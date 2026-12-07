CREATE TABLE public.orders(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),number bigint GENERATED ALWAYS AS IDENTITY UNIQUE,customer_id uuid NOT NULL REFERENCES public.customers(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),channel text NOT NULL CHECK(channel IN ('manual','website','wholesale','amazon','flipkart','myntra')),payment_method text NOT NULL CHECK(payment_method IN ('prepaid','cod')),status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','confirmed','picked','packed','shipped','delivered','cancelled')),lines jsonb NOT NULL,total_minor bigint NOT NULL CHECK(total_minor BETWEEN 0 AND 9007199254740991),paid_minor bigint NOT NULL DEFAULT 0 CHECK(paid_minor BETWEEN 0 AND total_minor),courier text NOT NULL DEFAULT '',awb text NOT NULL DEFAULT '',tracking_url text NOT NULL DEFAULT '',notes text NOT NULL DEFAULT '',revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.orders TO authenticated; GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY orders_read ON public.orders FOR SELECT TO authenticated USING(public.has_permission('orders.view'));
CREATE INDEX orders_customer_idx ON public.orders(customer_id); CREATE INDEX orders_warehouse_idx ON public.orders(warehouse_id); CREATE INDEX orders_created_idx ON public.orders(created_at,id);
CREATE TABLE public.payment_records(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid NOT NULL REFERENCES public.orders(id),operation_key uuid NOT NULL UNIQUE,kind text NOT NULL CHECK(kind IN ('receipt','refund')),amount_minor bigint NOT NULL CHECK(amount_minor BETWEEN 1 AND 9007199254740991),reference text NOT NULL CHECK(length(trim(reference)) BETWEEN 1 AND 160),actor_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.payment_records TO authenticated; GRANT ALL ON public.payment_records TO service_role;
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY payment_records_read ON public.payment_records FOR SELECT TO authenticated USING(public.has_permission('finance.view'));
CREATE INDEX payment_order_idx ON public.payment_records(order_id);
CREATE FUNCTION hub_private.order_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid:=nullif(p->>'id','')::uuid; act text:=p->>'action'; op uuid; prev public.operation_receipts; ord public.orders; ln jsonb; v public.product_variations; qty integer; total numeric:=0; line_total numeric; tax integer; line_values jsonb:='[]'; next_status text; balance public.finished_balances; amount bigint;
BEGIN
IF NOT public.has_permission(CASE WHEN act='payment' THEN 'finance.manage' ELSE 'orders.manage' END) THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF act IN ('create','payment') THEN
op:=(p->>'operation_key')::uuid; PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0)); SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;
IF prev.id IS NOT NULL THEN IF prev.actor_id<>auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Operation key reused'; END IF; RETURN (prev.result->>'id')::uuid; END IF;
END IF;
IF act='create' THEN
IF jsonb_typeof(p->'lines')<>'array' OR jsonb_array_length(p->'lines') NOT BETWEEN 1 AND 50 OR length(coalesce(p->>'notes',''))>10000 OR NOT EXISTS(SELECT 1 FROM public.customers WHERE id=(p->>'customer_id')::uuid AND active) OR NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=(p->>'warehouse_id')::uuid AND active) THEN RAISE EXCEPTION 'Invalid order'; END IF;
IF (SELECT count(DISTINCT x->>'variation_id') FROM jsonb_array_elements(p->'lines') x)<>jsonb_array_length(p->'lines') THEN RAISE EXCEPTION 'Duplicate variation'; END IF;
PERFORM id FROM public.finished_balances WHERE warehouse_id=(p->>'warehouse_id')::uuid AND variation_id IN (SELECT (x->>'variation_id')::uuid FROM jsonb_array_elements(p->'lines') x) ORDER BY variation_id FOR UPDATE;
FOR ln IN SELECT value FROM jsonb_array_elements(p->'lines') LOOP
SELECT * INTO v FROM public.product_variations WHERE id=(ln->>'variation_id')::uuid AND active AND pricing_approved FOR SHARE;
qty:=(ln->>'quantity')::integer; tax:=(ln->>'tax_bps')::integer;
IF v.id IS NULL OR qty NOT BETWEEN 1 AND 1000000 OR tax NOT BETWEEN 0 AND 10000 THEN RAISE EXCEPTION 'Invalid order line'; END IF;
SELECT * INTO balance FROM public.finished_balances WHERE variation_id=v.id AND warehouse_id=(p->>'warehouse_id')::uuid;
IF balance.id IS NULL OR balance.quantity-balance.reserved<qty THEN RAISE EXCEPTION 'Insufficient available stock'; END IF;
UPDATE public.finished_balances SET reserved=reserved+qty,updated_at=now() WHERE id=balance.id;
line_total:=v.selling_price_minor::numeric*qty; total:=total+line_total+round(line_total*tax/10000);
line_values:=line_values||jsonb_build_array(jsonb_build_object('variation_id',v.id,'sku',v.sku,'barcode',v.barcode,'quantity',qty,'unit_price_minor',v.selling_price_minor,'tax_bps',tax,'tax_minor',round(line_total*tax/10000)));
END LOOP;
IF total>9007199254740991 THEN RAISE EXCEPTION 'Order amount exceeds safe limit'; END IF;
INSERT INTO public.orders(customer_id,warehouse_id,channel,payment_method,lines,total_minor,notes) VALUES((p->>'customer_id')::uuid,(p->>'warehouse_id')::uuid,p->>'channel',p->>'payment_method',line_values,total::bigint,coalesce(p->>'notes','')) RETURNING id INTO v_id;
ELSE
SELECT * INTO ord FROM public.orders WHERE id=v_id FOR UPDATE; IF ord.id IS NULL OR ord.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed'; END IF;
IF act='payment' THEN
amount:=(p->>'amount_minor')::bigint; IF amount<=0 OR length(trim(coalesce(p->>'reference',''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Invalid payment'; END IF;
IF p->>'kind'='receipt' AND ord.status<>'cancelled' AND ord.paid_minor+amount<=ord.total_minor THEN UPDATE public.orders SET paid_minor=paid_minor+amount,revision=revision+1,updated_at=now() WHERE id=v_id;
ELSIF p->>'kind'='refund' AND ord.status='cancelled' AND amount<=ord.paid_minor THEN UPDATE public.orders SET paid_minor=paid_minor-amount,revision=revision+1,updated_at=now() WHERE id=v_id;
ELSE RAISE EXCEPTION 'Invalid payment amount or state'; END IF;
INSERT INTO public.payment_records(order_id,operation_key,kind,amount_minor,reference,actor_id) VALUES(v_id,op,p->>'kind',amount,p->>'reference',auth.uid());
ELSIF act='cancel' AND ord.status IN ('draft','confirmed','picked','packed') THEN
FOR ln IN SELECT value FROM jsonb_array_elements(ord.lines) ORDER BY value->>'variation_id' LOOP UPDATE public.finished_balances SET reserved=reserved-(ln->>'quantity')::integer,updated_at=now() WHERE variation_id=(ln->>'variation_id')::uuid AND warehouse_id=ord.warehouse_id; END LOOP;
UPDATE public.orders SET status='cancelled',revision=revision+1,updated_at=now() WHERE id=v_id;
ELSIF act='advance' THEN
next_status:=CASE ord.status WHEN 'draft' THEN 'confirmed' WHEN 'confirmed' THEN 'picked' WHEN 'picked' THEN 'packed' WHEN 'shipped' THEN 'delivered' END;
IF next_status IS NULL THEN RAISE EXCEPTION 'Invalid order transition'; END IF;
UPDATE public.orders SET status=next_status,revision=revision+1,updated_at=now() WHERE id=v_id;
ELSIF act='ship' AND ord.status='packed' THEN
IF ord.payment_method='prepaid' AND ord.paid_minor<ord.total_minor THEN RAISE EXCEPTION 'Prepaid order not settled'; END IF;
IF length(trim(coalesce(p->>'courier',''))) NOT BETWEEN 1 AND 160 OR length(trim(coalesce(p->>'awb',''))) NOT BETWEEN 1 AND 80 OR coalesce(p->>'tracking_url','') !~ '^https://[^[:space:]]+$' OR length(p->>'tracking_url')>2000 THEN RAISE EXCEPTION 'Courier, AWB and HTTPS tracking URL required'; END IF;
FOR ln IN SELECT value FROM jsonb_array_elements(ord.lines) ORDER BY value->>'variation_id' LOOP
UPDATE public.finished_balances SET reserved=reserved-(ln->>'quantity')::integer,quantity=quantity-(ln->>'quantity')::integer,updated_at=now() WHERE variation_id=(ln->>'variation_id')::uuid AND warehouse_id=ord.warehouse_id;
INSERT INTO public.finished_movements(variation_id,warehouse_id,quantity,source_id,reason,actor_id) VALUES((ln->>'variation_id')::uuid,ord.warehouse_id,-(ln->>'quantity')::integer,ord.id,'Order dispatch',auth.uid());
END LOOP;
UPDATE public.orders SET status='shipped',courier=p->>'courier',awb=p->>'awb',tracking_url=p->>'tracking_url',revision=revision+1,updated_at=now() WHERE id=v_id;
ELSE RAISE EXCEPTION 'Invalid order action'; END IF;
END IF;
IF act IN ('create','payment') THEN INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',v_id)); END IF;
PERFORM public.hub_audit('order.'||act,'orders',v_id::text); RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.order_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.order_action(jsonb) TO authenticated;
CREATE FUNCTION public.order_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.order_action(p) $$;
REVOKE ALL ON FUNCTION public.order_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.order_action(jsonb) TO authenticated;
DO $fix$ DECLARE def text; BEGIN SELECT pg_get_functiondef('hub_private.purchase_action(jsonb)'::regprocedure) INTO def;
def:=replace(def,$a$IF act='create' THEN$a$,$a$IF act='create' THEN
op:=(p->>'operation_key')::uuid; PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0)); SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;
IF prev.id IS NOT NULL THEN IF prev.actor_id<>auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Operation key reused'; END IF; RETURN (prev.result->>'id')::uuid; END IF;$a$);
def:=replace(def,$a$PERFORM public.hub_audit('purchase.'||act$a$,$a$IF act='create' THEN INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',v_id)); END IF;
PERFORM public.hub_audit('purchase.'||act$a$); EXECUTE def; END $fix$;