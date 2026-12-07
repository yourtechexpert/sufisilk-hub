ALTER TABLE public.finished_balances ADD COLUMN revision integer NOT NULL DEFAULT 1;
CREATE FUNCTION public.hub_finished_revision() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.revision:=OLD.revision+1; NEW.updated_at:=clock_timestamp(); RETURN NEW; END $$;
CREATE TRIGGER finished_revision BEFORE UPDATE ON public.finished_balances FOR EACH ROW EXECUTE FUNCTION public.hub_finished_revision();
CREATE TABLE public.finished_stock_counts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),variation_id uuid NOT NULL REFERENCES public.product_variations(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),expected_quantity integer NOT NULL,expected_reserved integer NOT NULL,expected_revision integer NOT NULL,counted_quantity integer NOT NULL CHECK(counted_quantity>=0),reason text NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500),status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','posted','cancelled')),revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.finished_stock_counts TO authenticated; GRANT ALL ON public.finished_stock_counts TO service_role;
ALTER TABLE public.finished_stock_counts ENABLE ROW LEVEL SECURITY;
CREATE POLICY finished_counts_read ON public.finished_stock_counts FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX finished_counts_variation_idx ON public.finished_stock_counts(variation_id); CREATE INDEX finished_counts_warehouse_idx ON public.finished_stock_counts(warehouse_id); CREATE INDEX finished_counts_created_idx ON public.finished_stock_counts(created_at,id);
CREATE TRIGGER finished_counts_touch BEFORE UPDATE ON public.finished_stock_counts FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
CREATE FUNCTION hub_private.finished_stock_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE act text:=p->>'action'; op uuid:=(p->>'operation_key')::uuid; prev public.operation_receipts; v uuid:=(p->>'variation_id')::uuid; w uuid:=(p->>'warehouse_id')::uuid; d uuid:=nullif(p->>'destination_id','')::uuid; q integer:=(p->>'quantity')::integer; b public.finished_balances; c public.finished_stock_counts; result_id uuid:=op; why text:=trim(coalesce(p->>'reason','')); delta integer;
BEGIN
IF NOT public.has_permission(CASE WHEN act IN ('adjust','post_count','cancel_count') THEN 'inventory.adjust' WHEN act IN ('transfer','create_count') THEN 'inventory.manage' ELSE '' END) THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF op IS NULL THEN RAISE EXCEPTION 'Retry key required'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0)); SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;
IF prev.id IS NOT NULL THEN IF prev.actor_id<>auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Operation key reused'; END IF; RETURN (prev.result->>'id')::uuid; END IF;
IF act IN ('post_count','cancel_count') THEN
SELECT * INTO c FROM public.finished_stock_counts WHERE id=(p->>'id')::uuid FOR UPDATE;
IF c.id IS NULL OR c.status<>'draft' OR c.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Count changed'; END IF;
v:=c.variation_id; w:=c.warehouse_id; result_id:=c.id;
END IF;
PERFORM id FROM public.product_variations WHERE id=v FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Invalid variation'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=w AND active) THEN RAISE EXCEPTION 'Invalid warehouse'; END IF;
INSERT INTO public.finished_balances(variation_id,warehouse_id) VALUES(v,w) ON CONFLICT(variation_id,warehouse_id) DO NOTHING;
SELECT * INTO b FROM public.finished_balances WHERE variation_id=v AND warehouse_id=w FOR UPDATE;
IF act IN ('adjust','transfer','create_count') AND (q IS NULL OR abs(q)>1000000 OR length(why) NOT BETWEEN 1 AND 500) THEN RAISE EXCEPTION 'Invalid quantity or reason'; END IF;
IF act='transfer' THEN
IF q<=0 OR d IS NULL OR d=w OR NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=d AND active) THEN RAISE EXCEPTION 'Invalid destination'; END IF;
IF q>b.quantity-b.reserved THEN RAISE EXCEPTION 'Reserved or unavailable stock'; END IF;
INSERT INTO public.finished_balances(variation_id,warehouse_id) VALUES(v,d) ON CONFLICT(variation_id,warehouse_id) DO NOTHING;
UPDATE public.finished_balances SET quantity=quantity-q WHERE id=b.id;
UPDATE public.finished_balances SET quantity=quantity+q WHERE variation_id=v AND warehouse_id=d;
INSERT INTO public.finished_movements(variation_id,warehouse_id,quantity,source_id,reason,actor_id) VALUES(v,w,-q,op,'Transfer: '||why,auth.uid()),(v,d,q,op,'Transfer: '||why,auth.uid());
ELSIF act='adjust' THEN
IF q=0 OR b.quantity+q<b.reserved THEN RAISE EXCEPTION 'Adjustment affects reserved stock'; END IF;
UPDATE public.finished_balances SET quantity=quantity+q WHERE id=b.id;
INSERT INTO public.finished_movements(variation_id,warehouse_id,quantity,source_id,reason,actor_id) VALUES(v,w,q,op,'Adjustment: '||why,auth.uid());
ELSIF act='create_count' THEN
IF q<0 THEN RAISE EXCEPTION 'Count must be nonnegative'; END IF;
INSERT INTO public.finished_stock_counts(variation_id,warehouse_id,expected_quantity,expected_reserved,expected_revision,counted_quantity,reason) VALUES(v,w,b.quantity,b.reserved,b.revision,q,why) RETURNING id INTO result_id;
ELSIF act='post_count' THEN
IF b.revision<>c.expected_revision OR b.quantity<>c.expected_quantity OR b.reserved<>c.expected_reserved THEN RAISE EXCEPTION 'Stock changed since count; recount'; END IF;
IF c.counted_quantity<b.reserved THEN RAISE EXCEPTION 'Count below reserved stock'; END IF;
delta:=c.counted_quantity-b.quantity;
IF delta<>0 THEN UPDATE public.finished_balances SET quantity=c.counted_quantity WHERE id=b.id; INSERT INTO public.finished_movements(variation_id,warehouse_id,quantity,source_id,reason,actor_id) VALUES(v,w,delta,c.id,'Physical count: '||c.reason,auth.uid()); END IF;
UPDATE public.finished_stock_counts SET status='posted',revision=revision+1 WHERE id=c.id;
ELSIF act='cancel_count' THEN UPDATE public.finished_stock_counts SET status='cancelled',revision=revision+1 WHERE id=c.id;
ELSE RAISE EXCEPTION 'Invalid stock action'; END IF;
INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',result_id));
PERFORM public.hub_audit('finished_stock.'||act,'finished_movements',result_id::text,jsonb_build_object('reason',CASE WHEN c.id IS NULL THEN why ELSE c.reason END)); RETURN result_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.finished_stock_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.finished_stock_action(jsonb) TO authenticated;
CREATE FUNCTION public.finished_stock_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.finished_stock_action(p) $$;
REVOKE ALL ON FUNCTION public.finished_stock_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.finished_stock_action(jsonb) TO authenticated;
CREATE TABLE public.work_records(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),kind text NOT NULL CHECK(kind IN ('support','artwork','supplier_item','purchase_request','channel_mapping','email_template')),name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 160),status text NOT NULL DEFAULT 'draft',details jsonb NOT NULL CHECK(jsonb_typeof(details)='object' AND octet_length(details::text)<=60000),revision integer NOT NULL DEFAULT 1,actor_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.work_records TO authenticated; GRANT ALL ON public.work_records TO service_role;
ALTER TABLE public.work_records ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.work_permission(k text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT CASE k WHEN 'support' THEN 'customers.manage' WHEN 'artwork' THEN 'catalog.edit' WHEN 'supplier_item' THEN 'suppliers.manage' WHEN 'purchase_request' THEN 'suppliers.manage' WHEN 'channel_mapping' THEN 'channels.manage' WHEN 'email_template' THEN 'marketing.manage' END $$;
REVOKE ALL ON FUNCTION public.work_permission(text) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.work_permission(text) TO authenticated,service_role;
CREATE POLICY work_read ON public.work_records FOR SELECT TO authenticated USING(public.has_permission(public.work_permission(kind)));
CREATE INDEX work_records_kind_name_idx ON public.work_records(kind,name,id); CREATE INDEX work_records_kind_status_idx ON public.work_records(kind,status,updated_at,id);
CREATE TABLE public.work_record_revisions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),record_id uuid NOT NULL REFERENCES public.work_records(id),revision integer NOT NULL,snapshot jsonb NOT NULL,actor_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(record_id,revision));
GRANT SELECT ON public.work_record_revisions TO authenticated; GRANT ALL ON public.work_record_revisions TO service_role;
ALTER TABLE public.work_record_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY work_history_read ON public.work_record_revisions FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.work_records r WHERE r.id=record_id AND public.has_permission(public.work_permission(r.kind))));
CREATE INDEX work_history_record_idx ON public.work_record_revisions(record_id,revision);
CREATE TRIGGER work_touch BEFORE UPDATE ON public.work_records FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
CREATE FUNCTION hub_private.save_work_record(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid:=nullif(p->>'id','')::uuid; k text:=p->>'kind'; s text:=p->>'status'; d jsonb:=p->'details'; old public.work_records; ref uuid; field text;
BEGIN
IF NOT public.has_permission(public.work_permission(k)) THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF length(trim(coalesce(p->>'name',''))) NOT BETWEEN 1 AND 160 OR jsonb_typeof(d) IS DISTINCT FROM 'object' OR octet_length(d::text)>60000 THEN RAISE EXCEPTION 'Invalid record'; END IF;
IF (k='support' AND s NOT IN ('open','in_progress','resolved','closed')) OR (k<>'support' AND s NOT IN ('draft','under_review','approved','archived')) OR s IS NULL THEN RAISE EXCEPTION 'Invalid status'; END IF;
IF v_id IS NOT NULL THEN SELECT * INTO old FROM public.work_records WHERE id=v_id FOR UPDATE; IF old.id IS NULL OR old.kind<>k OR old.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed'; END IF; END IF;
IF k='support' THEN
IF d->>'priority' NOT IN ('low','normal','high','urgent') OR d->>'category' NOT IN ('enquiry','order','leaking_bottle','damaged_bottle','complaint','replacement','refund') OR length(coalesce(d->>'description','')) NOT BETWEEN 1 AND 20000 THEN RAISE EXCEPTION 'Invalid ticket'; END IF;
IF s IN ('resolved','closed') AND length(trim(coalesce(d->>'resolution','')))=0 THEN RAISE EXCEPTION 'Resolution required'; END IF;
ELSIF k='artwork' THEN
IF d->>'category' NOT IN ('uv_sticker','non_uv_sticker','bottle_label','box','gift_packaging','shipping','insert','brand_seal') OR (d->>'width_mm')::numeric NOT BETWEEN 1 AND 2000 OR (d->>'height_mm')::numeric NOT BETWEEN 1 AND 2000 OR (d->>'cost_minor')::bigint NOT BETWEEN 0 AND 9007199254740991 THEN RAISE EXCEPTION 'Invalid artwork'; END IF;
IF s='approved' AND (length(trim(coalesce(d->>'review_reference','')))=0 OR length(trim(coalesce(d->>'file_reference','')))=0) THEN RAISE EXCEPTION 'Actual file and authorized review required'; END IF;
ELSIF k='supplier_item' THEN
IF nullif(d->>'supplier_id','') IS NULL OR nullif(d->>'material_id','') IS NULL OR length(trim(coalesce(d->>'supplier_sku','')))=0 OR (d->>'minimum_quantity')::numeric<=0 OR (d->>'lead_days')::integer NOT BETWEEN 0 AND 3650 OR (d->>'price_minor')::bigint NOT BETWEEN 0 AND 9007199254740991 THEN RAISE EXCEPTION 'Invalid supplier item'; END IF;
ELSIF k='purchase_request' THEN
IF nullif(d->>'material_id','') IS NULL OR nullif(d->>'warehouse_id','') IS NULL OR (d->>'quantity')::numeric<=0 OR nullif(d->>'required_date','')::date IS NULL OR length(trim(coalesce(d->>'reason','')))=0 THEN RAISE EXCEPTION 'Invalid purchase request'; END IF;
ELSIF k='channel_mapping' THEN
IF d->>'channel' NOT IN ('website','amazon','flipkart','myntra','manual','pos','wholesale') OR nullif(d->>'variation_id','') IS NULL OR length(trim(coalesce(d->>'external_sku','')))=0 OR (d->>'price_minor')::bigint NOT BETWEEN 0 AND 9007199254740991 THEN RAISE EXCEPTION 'Invalid channel mapping'; END IF;
ELSIF k='email_template' THEN
IF d->>'purpose' NOT IN ('transactional','marketing') OR length(trim(coalesce(d->>'subject','')))=0 OR length(coalesce(d->>'body','')) NOT BETWEEN 1 AND 30000 THEN RAISE EXCEPTION 'Invalid template'; END IF;
END IF;
FOREACH field IN ARRAY ARRAY['customer_id','order_id','product_id','variation_id','batch_id','supplier_id','material_id','warehouse_id','assigned_to'] LOOP
ref:=nullif(d->>field,'')::uuid;
IF ref IS NOT NULL THEN
IF NOT (CASE field WHEN 'customer_id' THEN EXISTS(SELECT 1 FROM public.customers WHERE id=ref) WHEN 'order_id' THEN EXISTS(SELECT 1 FROM public.orders WHERE id=ref) WHEN 'product_id' THEN EXISTS(SELECT 1 FROM public.products WHERE id=ref) WHEN 'variation_id' THEN EXISTS(SELECT 1 FROM public.product_variations WHERE id=ref) WHEN 'batch_id' THEN EXISTS(SELECT 1 FROM public.production_batches WHERE id=ref) WHEN 'supplier_id' THEN EXISTS(SELECT 1 FROM public.suppliers WHERE id=ref AND active) WHEN 'material_id' THEN EXISTS(SELECT 1 FROM public.materials WHERE id=ref AND active) WHEN 'warehouse_id' THEN EXISTS(SELECT 1 FROM public.warehouses WHERE id=ref AND active) WHEN 'assigned_to' THEN EXISTS(SELECT 1 FROM public.profiles WHERE user_id=ref AND status='active') ELSE false END) THEN RAISE EXCEPTION 'Invalid related record'; END IF;
END IF;
END LOOP;
IF s='approved' AND k IN ('purchase_request','supplier_item','channel_mapping','email_template') AND length(trim(coalesce(d->>'review_reference','')))=0 THEN RAISE EXCEPTION 'Review reference required'; END IF;
IF v_id IS NULL THEN INSERT INTO public.work_records(kind,name,status,details,actor_id) VALUES(k,trim(p->>'name'),s,d,auth.uid()) RETURNING id INTO v_id;
ELSE INSERT INTO public.work_record_revisions(record_id,revision,snapshot,actor_id) VALUES(old.id,old.revision,to_jsonb(old),auth.uid()); UPDATE public.work_records SET name=trim(p->>'name'),status=s,details=d,revision=revision+1,actor_id=auth.uid() WHERE id=v_id; END IF;
PERFORM public.hub_audit('work_record.saved','work_records',v_id::text,jsonb_build_object('kind',k,'status',s)); RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.save_work_record(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.save_work_record(jsonb) TO authenticated;
CREATE FUNCTION public.save_work_record(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.save_work_record(p) $$;
REVOKE ALL ON FUNCTION public.save_work_record(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.save_work_record(jsonb) TO authenticated;