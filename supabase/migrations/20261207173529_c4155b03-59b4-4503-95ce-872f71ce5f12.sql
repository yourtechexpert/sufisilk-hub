CREATE TABLE public.sales_returns(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid NOT NULL REFERENCES public.orders(id),kind text NOT NULL CHECK(kind IN ('customer','rto')),lines jsonb NOT NULL,reason text NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 2000),status text NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','received','approved','rejected','cancelled')),quality_notes text NOT NULL DEFAULT '',refund_limit_minor bigint NOT NULL CHECK(refund_limit_minor BETWEEN 0 AND 9007199254740991),revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.sales_returns TO authenticated;GRANT ALL ON public.sales_returns TO service_role;
ALTER TABLE public.sales_returns ENABLE ROW LEVEL SECURITY;
CREATE POLICY sales_returns_read ON public.sales_returns FOR SELECT TO authenticated USING(public.has_permission('orders.view'));
CREATE INDEX sales_returns_order_idx ON public.sales_returns(order_id);
CREATE TABLE public.cod_settlements(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid NOT NULL REFERENCES public.orders(id),gross_minor bigint NOT NULL CHECK(gross_minor>0),fee_minor bigint NOT NULL CHECK(fee_minor>=0),net_minor bigint NOT NULL CHECK(net_minor>=0),reference text NOT NULL CHECK(length(trim(reference)) BETWEEN 1 AND 160),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),CHECK(gross_minor=fee_minor+net_minor),UNIQUE(order_id,reference));
GRANT SELECT ON public.cod_settlements TO authenticated;GRANT ALL ON public.cod_settlements TO service_role;
ALTER TABLE public.cod_settlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY cod_settlements_read ON public.cod_settlements FOR SELECT TO authenticated USING(public.has_permission('finance.view'));
CREATE INDEX cod_settlements_order_idx ON public.cod_settlements(order_id);
CREATE FUNCTION hub_private.sales_aftercare(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE action text:=p->>'action';op uuid:=(p->>'operation_key')::uuid;prev public.operation_receipts;ord public.orders;ret public.sales_returns;v_id uuid;line jsonb;original jsonb;lines_out jsonb:='[]';previous_qty integer;qty integer;total numeric:=0;gross bigint;fee bigint;net bigint;scan jsonb;
BEGIN
IF NOT public.has_permission(CASE WHEN action='cod' THEN 'finance.manage' ELSE 'orders.manage' END) THEN RAISE EXCEPTION 'Not authorized';END IF;
IF op IS NULL THEN RAISE EXCEPTION 'Retry key required';END IF;PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0));SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;
IF prev.id IS NOT NULL THEN IF prev.actor_id IS DISTINCT FROM auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Retry payload changed';END IF;RETURN (prev.result->>'id')::uuid;END IF;
IF action IN ('request','cod') THEN SELECT * INTO ord FROM public.orders WHERE id=(p->>'order_id')::uuid FOR UPDATE;IF ord.id IS NULL THEN RAISE EXCEPTION 'Invalid order';END IF;
IF action='request' THEN
IF (p->>'kind'='customer' AND ord.status<>'delivered') OR (p->>'kind'='rto' AND ord.status<>'shipped') OR p->>'kind' NOT IN ('customer','rto') OR length(trim(coalesce(p->>'reason',''))) NOT BETWEEN 1 AND 2000 OR jsonb_typeof(p->'lines') IS DISTINCT FROM 'array' OR jsonb_array_length(p->'lines') NOT BETWEEN 1 AND 50 THEN RAISE EXCEPTION 'Invalid return request';END IF;
FOR line IN SELECT value FROM jsonb_array_elements(p->'lines') LOOP
SELECT value INTO original FROM jsonb_array_elements(ord.lines) x WHERE x->>'variation_id'=line->>'variation_id';qty:=(line->>'quantity')::int;
SELECT coalesce(sum((x->>'quantity')::int),0) INTO previous_qty FROM public.sales_returns r CROSS JOIN LATERAL jsonb_array_elements(r.lines) x WHERE r.order_id=ord.id AND r.status<>'cancelled' AND x->>'variation_id'=line->>'variation_id';
IF original IS NULL OR qty IS NULL OR qty<1 OR qty>(original->>'quantity')::int-previous_qty OR EXISTS(SELECT 1 FROM jsonb_array_elements(lines_out) x WHERE x->>'variation_id'=line->>'variation_id') THEN RAISE EXCEPTION 'Return exceeds delivered quantity';END IF;
lines_out:=lines_out||jsonb_build_array(original||jsonb_build_object('quantity',qty));total:=total+(original->>'unit_price_minor')::numeric*qty+round((original->>'tax_minor')::numeric*qty/(original->>'quantity')::int);
END LOOP;
INSERT INTO public.sales_returns(order_id,kind,lines,reason,refund_limit_minor) VALUES(ord.id,p->>'kind',lines_out,p->>'reason',total::bigint) RETURNING id INTO v_id;
ELSE
gross:=(p->>'gross_minor')::bigint;fee:=(p->>'fee_minor')::bigint;net:=(p->>'net_minor')::bigint;
IF ord.status<>'delivered' OR ord.payment_method<>'cod' OR gross IS NULL OR fee IS NULL OR net IS NULL OR gross<=0 OR fee<0 OR net<0 OR gross<>fee+net OR gross>ord.total_minor-ord.paid_minor OR length(trim(coalesce(p->>'reference',''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Invalid COD collection';END IF;
INSERT INTO public.cod_settlements(order_id,gross_minor,fee_minor,net_minor,reference) VALUES(ord.id,gross,fee,net,trim(p->>'reference')) RETURNING id INTO v_id;
UPDATE public.orders SET paid_minor=paid_minor+gross,revision=revision+1,updated_at=now() WHERE id=ord.id;
INSERT INTO public.payment_records(order_id,operation_key,kind,amount_minor,reference,actor_id) VALUES(ord.id,op,'receipt',gross,p->>'reference',auth.uid());
IF fee>0 THEN INSERT INTO public.expenses(name,category,amount_minor,expense_date,reference,notes) VALUES('COD fee · ORD-'||ord.number,'shipping',fee,(now() AT TIME ZONE 'Asia/Kolkata')::date,p->>'reference','Recorded courier fee on actual COD remittance');END IF;
END IF;
ELSE
SELECT order_id INTO v_id FROM public.sales_returns WHERE id=(p->>'id')::uuid;SELECT * INTO ord FROM public.orders WHERE id=v_id FOR UPDATE;SELECT * INTO ret FROM public.sales_returns WHERE id=(p->>'id')::uuid FOR UPDATE;
IF ret.id IS NULL OR ret.revision IS DISTINCT FROM (p->>'revision')::int THEN RAISE EXCEPTION 'Return changed';END IF;v_id:=ret.id;
IF action='receive' AND ret.status='requested' THEN
IF jsonb_typeof(p->'scans') IS DISTINCT FROM 'array' OR jsonb_array_length(p->'scans')<>jsonb_array_length(ret.lines) THEN RAISE EXCEPTION 'Scan every returned unit';END IF;
FOR line IN SELECT value FROM jsonb_array_elements(ret.lines) LOOP SELECT value INTO scan FROM jsonb_array_elements(p->'scans') x WHERE x->>'barcode'=line->>'barcode';IF scan IS NULL OR (scan->>'quantity')::int IS DISTINCT FROM (line->>'quantity')::int OR (SELECT count(*) FROM jsonb_array_elements(p->'scans') x WHERE x->>'barcode'=line->>'barcode')<>1 THEN RAISE EXCEPTION 'Returned barcode mismatch';END IF;END LOOP;
UPDATE public.sales_returns SET status='received',revision=revision+1,updated_at=now() WHERE id=ret.id;
ELSIF action IN ('approve','reject') AND ret.status='received' THEN
IF length(trim(coalesce(p->>'notes',''))) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Inspection evidence required';END IF;
IF action='approve' THEN
FOR line IN SELECT value FROM jsonb_array_elements(ret.lines) ORDER BY value->>'variation_id' LOOP
INSERT INTO public.finished_balances(variation_id,warehouse_id,quantity) VALUES((line->>'variation_id')::uuid,ord.warehouse_id,(line->>'quantity')::int) ON CONFLICT(variation_id,warehouse_id) DO UPDATE SET quantity=public.finished_balances.quantity+EXCLUDED.quantity,updated_at=now();
INSERT INTO public.finished_movements(variation_id,warehouse_id,quantity,source_id,reason,actor_id) VALUES((line->>'variation_id')::uuid,ord.warehouse_id,(line->>'quantity')::int,ret.id,'Inspected sales return',auth.uid());
END LOOP;END IF;
UPDATE public.sales_returns SET status=CASE WHEN action='approve' THEN 'approved' ELSE 'rejected' END,quality_notes=p->>'notes',revision=revision+1,updated_at=now() WHERE id=ret.id;
ELSIF action='cancel' AND ret.status='requested' THEN UPDATE public.sales_returns SET status='cancelled',revision=revision+1,updated_at=now() WHERE id=ret.id;
ELSE RAISE EXCEPTION 'Invalid return transition';END IF;
END IF;
INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',v_id));PERFORM public.hub_audit('sales.aftercare.'||action,CASE WHEN action='cod' THEN 'cod_settlements' ELSE 'sales_returns' END,v_id::text);RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.sales_aftercare(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.sales_aftercare(jsonb) TO authenticated;
CREATE FUNCTION public.sales_aftercare(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.sales_aftercare(p) $$;
REVOKE ALL ON FUNCTION public.sales_aftercare(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.sales_aftercare(jsonb) TO authenticated;
DO $$ DECLARE def text;BEGIN SELECT pg_get_functiondef('hub_private.order_action(jsonb)'::regprocedure) INTO def;def:=replace(def,'ord.status=''cancelled'' AND amount<=ord.paid_minor','(ord.status=''cancelled'' OR amount+(SELECT coalesce(sum(amount_minor),0) FROM public.payment_records WHERE order_id=ord.id AND kind=''refund'')<=(SELECT coalesce(sum(refund_limit_minor),0) FROM public.sales_returns WHERE order_id=ord.id AND status=''approved'')) AND amount<=ord.paid_minor');EXECUTE def;END $$;