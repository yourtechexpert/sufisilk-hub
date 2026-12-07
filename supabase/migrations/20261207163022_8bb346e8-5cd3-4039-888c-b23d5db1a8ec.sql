ALTER TABLE public.product_variations ADD COLUMN revision integer NOT NULL DEFAULT 1;
CREATE OR REPLACE FUNCTION public.hub_validate_catalogue() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ DECLARE t text; BEGIN
IF TG_TABLE_NAME='products' THEN IF length(trim(NEW.name)) NOT BETWEEN 1 AND 160 OR NEW.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR length(NEW.slug)>180 OR NEW.status NOT IN ('draft','archived') THEN RAISE EXCEPTION 'Invalid product draft'; END IF;
ELSE SELECT product_type INTO t FROM public.products WHERE id=NEW.product_id;
IF length(NEW.sku) NOT BETWEEN 1 AND 80 OR (t='perfume' AND NEW.size NOT IN ('50 ML','100 ML')) OR (t='attar' AND NEW.size NOT IN ('3 ML','6 ML','12 ML')) OR (t='combo' AND NEW.size<>'Gift box') THEN RAISE EXCEPTION 'Invalid variation'; END IF;
IF NEW.selling_price_minor<0 OR NEW.selling_price_minor>9007199254740991 OR NEW.mrp_minor<0 OR NEW.mrp_minor>9007199254740991 OR NEW.weight_g<0 OR (NEW.pricing_approved AND (NEW.selling_price_minor IS NULL OR NEW.mrp_minor IS NULL OR NEW.mrp_minor<NEW.selling_price_minor)) OR (NEW.active AND NOT NEW.pricing_approved) THEN RAISE EXCEPTION 'Invalid price or approval'; END IF;
END IF; RETURN NEW; END $$;
CREATE FUNCTION hub_private.variation_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE v_id uuid:=nullif(p->>'id','')::uuid; old public.product_variations; BEGIN
IF NOT public.has_permission(CASE WHEN p->>'action'='approve' THEN 'catalog.publish' ELSE 'catalog.edit' END) THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF v_id IS NOT NULL THEN SELECT * INTO old FROM public.product_variations WHERE id=v_id FOR UPDATE; IF old.id IS NULL OR old.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed'; END IF; END IF;
IF p->>'action'='approve' AND v_id IS NOT NULL THEN UPDATE public.product_variations SET pricing_approved=true,active=true,revision=revision+1 WHERE id=v_id;
ELSIF p->>'action'='save' THEN
IF length(coalesce(p->>'barcode',''))>80 OR length(coalesce(p->>'sku',''))>80 OR coalesce(p->>'barcode','') ~ '[^ -~]' THEN RAISE EXCEPTION 'Invalid identifier'; END IF;
IF v_id IS NULL THEN INSERT INTO public.product_variations(product_id,sku,barcode,size,selling_price_minor,mrp_minor,weight_g) VALUES((p->>'product_id')::uuid,p->>'sku',nullif(p->>'barcode',''),p->>'size',(p->>'selling_price_minor')::bigint,(p->>'mrp_minor')::bigint,(p->>'weight_g')::integer) RETURNING id INTO v_id;
ELSE IF EXISTS(SELECT 1 FROM public.formulations WHERE variation_id=v_id) AND old.product_id<>(p->>'product_id')::uuid THEN RAISE EXCEPTION 'Cannot change formulated product'; END IF; UPDATE public.product_variations SET product_id=(p->>'product_id')::uuid,sku=p->>'sku',barcode=nullif(p->>'barcode',''),size=p->>'size',selling_price_minor=(p->>'selling_price_minor')::bigint,mrp_minor=(p->>'mrp_minor')::bigint,weight_g=(p->>'weight_g')::integer,pricing_approved=false,active=false,revision=revision+1 WHERE id=v_id; END IF;
ELSE RAISE EXCEPTION 'Invalid variation action'; END IF; PERFORM public.hub_audit('variation.'||(p->>'action'),'product_variations',v_id::text); RETURN v_id; END $$;
REVOKE ALL ON FUNCTION hub_private.variation_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.variation_action(jsonb) TO authenticated;
CREATE FUNCTION public.variation_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.variation_action(p) $$;
REVOKE ALL ON FUNCTION public.variation_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.variation_action(jsonb) TO authenticated;
CREATE TABLE public.material_valuations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),material_id uuid NOT NULL REFERENCES public.materials(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),value_minor numeric(30,0) NOT NULL DEFAULT 0 CHECK(value_minor>=0),cost_known boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(material_id,warehouse_id));
GRANT SELECT ON public.material_valuations TO authenticated; GRANT ALL ON public.material_valuations TO service_role;
ALTER TABLE public.material_valuations ENABLE ROW LEVEL SECURITY;
CREATE POLICY valuations_read ON public.material_valuations FOR SELECT TO authenticated USING(public.has_permission('manufacturing.costs.view') OR public.has_permission('finance.view'));
CREATE INDEX valuations_warehouse_idx ON public.material_valuations(warehouse_id);
CREATE TABLE public.movement_costs(id uuid PRIMARY KEY REFERENCES public.stock_movements(id),cost_minor numeric(30,0) NOT NULL,cost_known boolean NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.movement_costs TO authenticated; GRANT ALL ON public.movement_costs TO service_role;
ALTER TABLE public.movement_costs ENABLE ROW LEVEL SECURITY;
CREATE POLICY movement_costs_read ON public.movement_costs FOR SELECT TO authenticated USING(public.has_permission('manufacturing.costs.view') OR public.has_permission('finance.view'));
CREATE OR REPLACE FUNCTION hub_private.move_stock(m uuid,w uuid,q numeric,op uuid,why text,src uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE before_qty numeric; val public.material_valuations; cost numeric; known boolean; movement uuid; price numeric;
BEGIN
IF q=0 OR q<>round(q,3) THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
INSERT INTO public.stock_balances(material_id,warehouse_id) VALUES(m,w) ON CONFLICT(material_id,warehouse_id) DO NOTHING;
SELECT quantity INTO before_qty FROM public.stock_balances WHERE material_id=m AND warehouse_id=w FOR UPDATE;
INSERT INTO public.material_valuations(material_id,warehouse_id,cost_known) VALUES(m,w,before_qty=0) ON CONFLICT(material_id,warehouse_id) DO NOTHING;
SELECT * INTO val FROM public.material_valuations WHERE material_id=m AND warehouse_id=w FOR UPDATE;
IF q<0 THEN cost:=CASE WHEN -q=before_qty THEN val.value_minor WHEN before_qty>0 THEN round(val.value_minor*(-q)/before_qty) ELSE 0 END; known:=val.cost_known;
ELSIF src IS NOT NULL AND why='Purchase receipt' THEN SELECT (x->>'unit_price_minor')::numeric INTO price FROM public.purchase_orders po CROSS JOIN LATERAL jsonb_array_elements(po.lines) x WHERE po.id=src AND (x->>'material_id')::uuid=m; IF price IS NULL THEN RAISE EXCEPTION 'Missing receipt price'; END IF; cost:=round(q*price); known:=true;
ELSE SELECT c.cost_minor,c.cost_known INTO cost,known FROM public.stock_movements sm JOIN public.movement_costs c ON c.id=sm.id WHERE sm.operation_key=op AND sm.material_id=m AND sm.quantity<0 LIMIT 1;
IF NOT FOUND THEN cost:=CASE WHEN before_qty>0 THEN round(val.value_minor*q/before_qty) ELSE 0 END; known:=before_qty>0 AND val.cost_known; END IF;
END IF;
UPDATE public.stock_balances SET quantity=quantity+q,updated_at=now() WHERE material_id=m AND warehouse_id=w;
UPDATE public.material_valuations SET value_minor=value_minor+CASE WHEN q<0 THEN -cost ELSE cost END,cost_known=CASE WHEN before_qty+q=0 THEN true ELSE val.cost_known AND known END,updated_at=now() WHERE id=val.id;
INSERT INTO public.stock_movements(operation_key,material_id,warehouse_id,quantity,reason,source_id,actor_id) VALUES(op,m,w,q,why,src,auth.uid()) RETURNING id INTO movement;
INSERT INTO public.movement_costs(id,cost_minor,cost_known) VALUES(movement,cost,known);
END $$;
CREATE TABLE public.formulations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 160),variation_id uuid NOT NULL REFERENCES public.product_variations(id),lines jsonb NOT NULL,notes text NOT NULL DEFAULT '',revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.formulations TO authenticated; GRANT ALL ON public.formulations TO service_role;
ALTER TABLE public.formulations ENABLE ROW LEVEL SECURITY;
CREATE POLICY formulations_read ON public.formulations FOR SELECT TO authenticated USING(public.has_permission('manufacturing.manage'));
CREATE INDEX formulations_variation_idx ON public.formulations(variation_id);
CREATE TABLE public.production_batches(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),batch_code text NOT NULL UNIQUE,formulation_id uuid NOT NULL REFERENCES public.formulations(id),variation_id uuid NOT NULL REFERENCES public.product_variations(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 1000000),snapshot jsonb NOT NULL,status text NOT NULL DEFAULT 'mixing' CHECK(status IN ('mixing','maturing','filling','packaging','quality','approved','rejected')),notes text NOT NULL DEFAULT '',revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.production_batches TO authenticated; GRANT ALL ON public.production_batches TO service_role;
ALTER TABLE public.production_batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY production_read ON public.production_batches FOR SELECT TO authenticated USING(public.has_permission('manufacturing.manage'));
CREATE INDEX batches_formulation_idx ON public.production_batches(formulation_id); CREATE INDEX batches_variation_idx ON public.production_batches(variation_id); CREATE INDEX batches_warehouse_idx ON public.production_batches(warehouse_id);
CREATE TABLE public.production_costs(id uuid PRIMARY KEY REFERENCES public.production_batches(id),material_cost_minor bigint NOT NULL CHECK(material_cost_minor>=0),additional_cost_minor bigint NOT NULL CHECK(additional_cost_minor>=0),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.production_costs TO authenticated; GRANT ALL ON public.production_costs TO service_role;
ALTER TABLE public.production_costs ENABLE ROW LEVEL SECURITY;
CREATE POLICY production_costs_read ON public.production_costs FOR SELECT TO authenticated USING(public.has_permission('manufacturing.costs.view') OR public.has_permission('finance.view'));
CREATE TABLE public.finished_balances(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),variation_id uuid NOT NULL REFERENCES public.product_variations(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),quantity integer NOT NULL DEFAULT 0 CHECK(quantity>=0),reserved integer NOT NULL DEFAULT 0 CHECK(reserved BETWEEN 0 AND quantity),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(variation_id,warehouse_id));
GRANT SELECT ON public.finished_balances TO authenticated; GRANT ALL ON public.finished_balances TO service_role;
ALTER TABLE public.finished_balances ENABLE ROW LEVEL SECURITY;
CREATE POLICY finished_read ON public.finished_balances FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX finished_warehouse_idx ON public.finished_balances(warehouse_id);
CREATE TABLE public.finished_movements(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),variation_id uuid NOT NULL REFERENCES public.product_variations(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),quantity integer NOT NULL CHECK(quantity<>0),source_id uuid NOT NULL,reason text NOT NULL,actor_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.finished_movements TO authenticated; GRANT ALL ON public.finished_movements TO service_role;
ALTER TABLE public.finished_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY finished_moves_read ON public.finished_movements FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX finished_moves_variation_idx ON public.finished_movements(variation_id); CREATE INDEX finished_moves_warehouse_idx ON public.finished_movements(warehouse_id); CREATE INDEX finished_moves_source_idx ON public.finished_movements(source_id);
CREATE FUNCTION hub_private.save_formulation(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE v_id uuid:=nullif(p->>'id','')::uuid; rev integer; ln jsonb; BEGIN
IF NOT public.has_permission('manufacturing.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF length(trim(coalesce(p->>'name',''))) NOT BETWEEN 1 AND 160 OR length(coalesce(p->>'notes',''))>10000 OR jsonb_typeof(p->'lines')<>'array' OR jsonb_array_length(p->'lines') NOT BETWEEN 1 AND 50 THEN RAISE EXCEPTION 'Invalid formulation'; END IF;
IF (SELECT count(DISTINCT x->>'material_id') FROM jsonb_array_elements(p->'lines') x)<>jsonb_array_length(p->'lines') THEN RAISE EXCEPTION 'Duplicate material'; END IF;
FOR ln IN SELECT value FROM jsonb_array_elements(p->'lines') LOOP IF (ln->>'quantity')::numeric<=0 OR (ln->>'quantity')::numeric>999999 OR (ln->>'quantity')::numeric<>round((ln->>'quantity')::numeric,3) OR NOT EXISTS(SELECT 1 FROM public.materials WHERE id=(ln->>'material_id')::uuid AND active) THEN RAISE EXCEPTION 'Invalid formulation line'; END IF; END LOOP;
IF v_id IS NULL THEN INSERT INTO public.formulations(name,variation_id,lines,notes) VALUES(trim(p->>'name'),(p->>'variation_id')::uuid,p->'lines',coalesce(p->>'notes','')) RETURNING id INTO v_id;
ELSE SELECT revision INTO rev FROM public.formulations WHERE id=v_id FOR UPDATE; IF rev IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed'; END IF; UPDATE public.formulations SET name=trim(p->>'name'),variation_id=(p->>'variation_id')::uuid,lines=p->'lines',notes=coalesce(p->>'notes',''),revision=revision+1,updated_at=now() WHERE id=v_id; END IF;
PERFORM public.hub_audit('formulation.saved','formulations',v_id::text); RETURN v_id; END $$;
REVOKE ALL ON FUNCTION hub_private.save_formulation(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.save_formulation(jsonb) TO authenticated;
CREATE FUNCTION public.save_formulation(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.save_formulation(p) $$;
REVOKE ALL ON FUNCTION public.save_formulation(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.save_formulation(jsonb) TO authenticated;
CREATE FUNCTION hub_private.production_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid:=nullif(p->>'id','')::uuid; act text:=p->>'action'; f public.formulations; b public.production_batches; op uuid; prev public.operation_receipts; ln jsonb; m uuid; qty numeric; n integer; cost numeric:=0; add_cost bigint; next_status text;
BEGIN
IF NOT public.has_permission('manufacturing.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF act='start' THEN
op:=(p->>'operation_key')::uuid; PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0)); SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op; IF prev.id IS NOT NULL THEN IF prev.actor_id<>auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Operation key reused'; END IF; RETURN (prev.result->>'id')::uuid; END IF;
SELECT * INTO f FROM public.formulations WHERE id=(p->>'formulation_id')::uuid FOR SHARE;
n:=(p->>'quantity')::integer; add_cost:=(p->>'additional_cost_minor')::bigint;
IF f.id IS NULL OR n NOT BETWEEN 1 AND 1000000 OR add_cost NOT BETWEEN 0 AND 9007199254740991 OR length(trim(coalesce(p->>'batch_code',''))) NOT BETWEEN 1 AND 80 OR length(coalesce(p->>'notes',''))>10000 THEN RAISE EXCEPTION 'Invalid batch'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=(p->>'warehouse_id')::uuid AND active) THEN RAISE EXCEPTION 'Invalid warehouse'; END IF;
PERFORM id FROM public.materials WHERE id IN (SELECT (x->>'material_id')::uuid FROM jsonb_array_elements(f.lines) x) ORDER BY id FOR UPDATE;
INSERT INTO public.production_batches(batch_code,formulation_id,variation_id,warehouse_id,quantity,snapshot,notes) VALUES(p->>'batch_code',f.id,f.variation_id,(p->>'warehouse_id')::uuid,n,to_jsonb(f),coalesce(p->>'notes','')) RETURNING id INTO v_id;
FOR ln IN SELECT value FROM jsonb_array_elements(f.lines) LOOP
m:=(ln->>'material_id')::uuid; qty:=(ln->>'quantity')::numeric*n;
IF NOT EXISTS(SELECT 1 FROM public.material_valuations WHERE material_id=m AND warehouse_id=(p->>'warehouse_id')::uuid AND cost_known) THEN RAISE EXCEPTION 'Material cost unknown; receive priced goods first'; END IF;
PERFORM hub_private.move_stock(m,(p->>'warehouse_id')::uuid,-qty,op,'Production consumption',v_id);
END LOOP;
SELECT coalesce(sum(c.cost_minor),0) INTO cost FROM public.stock_movements sm JOIN public.movement_costs c ON c.id=sm.id WHERE sm.operation_key=op;
IF cost+add_cost>9007199254740991 THEN RAISE EXCEPTION 'Cost exceeds safe limit'; END IF;
INSERT INTO public.production_costs(id,material_cost_minor,additional_cost_minor) VALUES(v_id,cost::bigint,add_cost);
INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',v_id));
ELSE
SELECT * INTO b FROM public.production_batches WHERE id=v_id FOR UPDATE; IF b.id IS NULL OR b.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed'; END IF;
next_status:=CASE b.status WHEN 'mixing' THEN 'maturing' WHEN 'maturing' THEN 'filling' WHEN 'filling' THEN 'packaging' WHEN 'packaging' THEN 'quality' END;
IF act='advance' AND next_status IS NOT NULL THEN UPDATE public.production_batches SET status=next_status,revision=revision+1,updated_at=now() WHERE id=v_id;
ELSIF act IN ('approve','reject') AND b.status='quality' THEN
IF length(trim(coalesce(p->>'quality_notes','')))=0 OR length(p->>'quality_notes')>2000 THEN RAISE EXCEPTION 'Quality notes required'; END IF;
UPDATE public.production_batches SET status=CASE act WHEN 'approve' THEN 'approved' ELSE 'rejected' END,notes=notes||E'\nQC: '||(p->>'quality_notes'),revision=revision+1,updated_at=now() WHERE id=v_id;
IF act='approve' THEN
INSERT INTO public.finished_balances(variation_id,warehouse_id,quantity) VALUES(b.variation_id,b.warehouse_id,b.quantity) ON CONFLICT(variation_id,warehouse_id) DO UPDATE SET quantity=public.finished_balances.quantity+EXCLUDED.quantity,updated_at=now();
INSERT INTO public.finished_movements(variation_id,warehouse_id,quantity,source_id,reason,actor_id) VALUES(b.variation_id,b.warehouse_id,b.quantity,b.id,'Quality-approved production',auth.uid());
END IF;
ELSE RAISE EXCEPTION 'Invalid production transition'; END IF;
END IF; PERFORM public.hub_audit('production.'||act,'production_batches',v_id::text); RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.production_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.production_action(jsonb) TO authenticated;
CREATE FUNCTION public.production_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.production_action(p) $$;
REVOKE ALL ON FUNCTION public.production_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.production_action(jsonb) TO authenticated;