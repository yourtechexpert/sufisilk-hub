CREATE TABLE public.quotation_requests(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),supplier_id uuid NOT NULL REFERENCES public.suppliers(id),title text NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 160),items jsonb NOT NULL,expires_at timestamptz NOT NULL,status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','submitted','reviewed','revoked')),revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.quotation_requests TO authenticated; GRANT ALL ON public.quotation_requests TO service_role;
ALTER TABLE public.quotation_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY quotation_requests_read ON public.quotation_requests FOR SELECT TO authenticated USING(public.has_permission('suppliers.view'));
CREATE INDEX quotation_requests_supplier_idx ON public.quotation_requests(supplier_id);
CREATE TABLE hub_private.quotation_tokens(request_id uuid PRIMARY KEY REFERENCES public.quotation_requests(id),token_hash text NOT NULL UNIQUE CHECK(token_hash ~ '^[a-f0-9]{64}$'),response_payload jsonb,created_at timestamptz NOT NULL DEFAULT now());
REVOKE ALL ON hub_private.quotation_tokens FROM PUBLIC,anon,authenticated; GRANT ALL ON hub_private.quotation_tokens TO service_role;
CREATE TABLE public.quotation_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),request_id uuid NOT NULL UNIQUE REFERENCES public.quotation_requests(id),lines jsonb NOT NULL,remarks text NOT NULL DEFAULT '',review_notes text NOT NULL DEFAULT '',created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.quotation_responses TO authenticated; GRANT ALL ON public.quotation_responses TO service_role;
ALTER TABLE public.quotation_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY quotation_responses_read ON public.quotation_responses FOR SELECT TO authenticated USING(public.has_permission('suppliers.view'));
CREATE TABLE public.quotation_revisions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),quotation_id uuid NOT NULL REFERENCES public.supplier_quotations(id),revision integer NOT NULL,snapshot jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(quotation_id,revision));
GRANT SELECT ON public.quotation_revisions TO authenticated; GRANT ALL ON public.quotation_revisions TO service_role;
ALTER TABLE public.quotation_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY quotation_revisions_read ON public.quotation_revisions FOR SELECT TO authenticated USING(public.has_permission('suppliers.view'));
CREATE FUNCTION hub_private.record_quotation_revision() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.quotation_revisions(quotation_id,revision,snapshot) VALUES(NEW.id,NEW.revision,to_jsonb(NEW)); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION hub_private.record_quotation_revision() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER quotation_history AFTER INSERT OR UPDATE ON public.supplier_quotations FOR EACH ROW EXECUTE FUNCTION hub_private.record_quotation_revision();
CREATE FUNCTION hub_private.quotation_request_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.quotation_requests; v_id uuid; item jsonb; items_out jsonb:='[]'; m public.materials; ref public.supplier_quotations; response public.quotation_responses; q numeric; price bigint; minimum numeric; valid date;
BEGIN
IF NOT public.has_permission('suppliers.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF p->>'action'='create' THEN
IF length(trim(coalesce(p->>'title',''))) NOT BETWEEN 1 AND 160 OR (p->>'token_hash') !~ '^[a-f0-9]{64}$' OR coalesce((p->>'days')::int,0) NOT BETWEEN 1 AND 30 OR jsonb_typeof(p->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(p->'items') NOT BETWEEN 1 AND 50 THEN RAISE EXCEPTION 'Invalid request'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.suppliers WHERE id=(p->>'supplier_id')::uuid AND active) THEN RAISE EXCEPTION 'Supplier unavailable'; END IF;
FOR item IN SELECT value FROM jsonb_array_elements(p->'items') LOOP
SELECT * INTO m FROM public.materials WHERE id=(item->>'material_id')::uuid AND active; q:=(item->>'quantity')::numeric;
IF m.id IS NULL OR q IS NULL OR q<=0 OR q>999999999 OR q<>round(q,3) OR EXISTS(SELECT 1 FROM jsonb_array_elements(items_out) x WHERE x->>'material_id'=m.id::text) THEN RAISE EXCEPTION 'Invalid requested material'; END IF;
SELECT * INTO ref FROM public.supplier_quotations WHERE supplier_id=(p->>'supplier_id')::uuid AND material_id=m.id AND active ORDER BY updated_at DESC,id LIMIT 1;
items_out:=items_out||jsonb_build_array(jsonb_build_object('material_id',m.id,'name',m.name,'unit',m.unit,'quantity',q::text,'reference_price_minor',ref.unit_price_minor,'reference_fragrance_name',coalesce(ref.supplier_fragrance_name,'')));
END LOOP;
INSERT INTO public.quotation_requests(supplier_id,title,items,expires_at) VALUES((p->>'supplier_id')::uuid,p->>'title',items_out,now()+make_interval(days=>(p->>'days')::int)) RETURNING id INTO v_id;
INSERT INTO hub_private.quotation_tokens(request_id,token_hash) VALUES(v_id,p->>'token_hash');
ELSE
SELECT * INTO r FROM public.quotation_requests WHERE id=(p->>'id')::uuid FOR UPDATE;
IF r.id IS NULL OR r.revision IS DISTINCT FROM (p->>'revision')::int THEN RAISE EXCEPTION 'Request changed'; END IF; v_id:=r.id;
IF p->>'action'='revoke' AND r.status IN ('open','submitted') THEN UPDATE public.quotation_requests SET status='revoked',revision=revision+1,updated_at=now() WHERE id=r.id;
ELSIF p->>'action'='review' AND r.status='submitted' THEN
IF length(coalesce(p->>'notes',''))>2000 THEN RAISE EXCEPTION 'Review too long'; END IF;
SELECT * INTO response FROM public.quotation_responses WHERE request_id=r.id;
FOR item IN SELECT value FROM jsonb_array_elements(response.lines) LOOP
IF item->>'unit_price_minor' IS NOT NULL AND coalesce((p->>'accept_prices')::boolean,false) THEN
price:=(item->>'unit_price_minor')::bigint; minimum:=(item->>'minimum_quantity')::numeric; valid:=(item->>'valid_until')::date;
IF valid < (now() AT TIME ZONE 'Asia/Kolkata')::date THEN RAISE EXCEPTION 'Suggested price has expired'; END IF;
INSERT INTO public.supplier_quotations(name,supplier_id,material_id,supplier_fragrance_name,unit_price_minor,minimum_quantity,valid_until,notes) VALUES(r.title||' · reviewed',r.supplier_id,(item->>'material_id')::uuid,coalesce(item->>'supplier_fragrance_name',''),price,minimum,valid,coalesce(item->>'remarks',''));
END IF; END LOOP;
UPDATE public.quotation_responses SET review_notes=coalesce(p->>'notes',''),updated_at=now() WHERE id=response.id;
UPDATE public.quotation_requests SET status='reviewed',revision=revision+1,updated_at=now() WHERE id=r.id;
ELSE RAISE EXCEPTION 'Invalid request action'; END IF;
END IF;
PERFORM public.hub_audit('quotation.request.'||(p->>'action'),'quotation_requests',v_id::text); RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.quotation_request_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.quotation_request_action(jsonb) TO authenticated;
CREATE FUNCTION public.quotation_request_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.quotation_request_action(p) $$;
REVOKE ALL ON FUNCTION public.quotation_request_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.quotation_request_action(jsonb) TO authenticated;
CREATE FUNCTION hub_private.supplier_quote_access(p_hash text,p_response jsonb DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.quotation_requests; tok hub_private.quotation_tokens; item jsonb; requested jsonb; cleaned jsonb:='[]'; response_id uuid; price numeric; minimum numeric; valid date; remarks text; normalized jsonb;
BEGIN
IF auth.role() IS DISTINCT FROM 'service_role' OR p_hash !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid link'; END IF;
SELECT * INTO tok FROM hub_private.quotation_tokens WHERE token_hash=p_hash;
IF tok.request_id IS NULL THEN RAISE EXCEPTION 'Invalid link'; END IF;
SELECT * INTO r FROM public.quotation_requests WHERE id=tok.request_id FOR UPDATE;
IF r.expires_at<=now() OR r.status='revoked' THEN RAISE EXCEPTION 'Invalid link'; END IF;
IF p_response IS NULL THEN RETURN jsonb_build_object('title',r.title,'items',r.items,'status',r.status,'expires_at',r.expires_at); END IF;
IF r.status<>'open' THEN
IF tok.response_payload=p_response AND r.status IN ('submitted','reviewed') THEN RETURN jsonb_build_object('status','submitted'); END IF; RAISE EXCEPTION 'Response already submitted'; END IF;
remarks:=coalesce(p_response->>'remarks','');
IF length(remarks)>2000 OR jsonb_typeof(p_response->'lines') IS DISTINCT FROM 'array' OR jsonb_array_length(p_response->'lines')<>jsonb_array_length(r.items) THEN RAISE EXCEPTION 'Invalid response'; END IF;
FOR item IN SELECT value FROM jsonb_array_elements(p_response->'lines') LOOP
SELECT value INTO requested FROM jsonb_array_elements(r.items) x WHERE x->>'material_id'=item->>'material_id';
IF requested IS NULL OR EXISTS(SELECT 1 FROM jsonb_array_elements(cleaned) x WHERE x->>'material_id'=item->>'material_id') OR length(coalesce(item->>'supplier_fragrance_name',''))>160 OR length(coalesce(item->>'remarks',''))>1000 THEN RAISE EXCEPTION 'Invalid material response'; END IF;
price:=(item->>'unit_price_minor')::numeric; minimum:=(item->>'minimum_quantity')::numeric; valid:=(item->>'valid_until')::date;
IF price IS NOT NULL AND (price<0 OR price>9007199254740991 OR price<>trunc(price) OR minimum IS NULL OR minimum<=0 OR minimum>999999999 OR minimum<>round(minimum,3) OR valid IS NULL OR valid<(now() AT TIME ZONE 'Asia/Kolkata')::date) THEN RAISE EXCEPTION 'Invalid suggested price'; END IF;
cleaned:=cleaned||jsonb_build_array(jsonb_build_object('material_id',item->>'material_id','unit_price_minor',price,'minimum_quantity',minimum,'valid_until',valid,'supplier_fragrance_name',coalesce(item->>'supplier_fragrance_name',''),'remarks',coalesce(item->>'remarks','')));
END LOOP;
INSERT INTO public.quotation_responses(request_id,lines,remarks) VALUES(r.id,cleaned,remarks) RETURNING id INTO response_id;
UPDATE hub_private.quotation_tokens SET response_payload=p_response WHERE request_id=r.id;
UPDATE public.quotation_requests SET status='submitted',revision=revision+1,updated_at=now() WHERE id=r.id;
PERFORM public.hub_audit('quotation.supplier_response','quotation_requests',r.id::text,jsonb_build_object('response_id',response_id)); RETURN jsonb_build_object('status','submitted');
END $$;
REVOKE ALL ON FUNCTION hub_private.supplier_quote_access(text,jsonb) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION hub_private.supplier_quote_access(text,jsonb) TO service_role;
CREATE FUNCTION public.supplier_quote_access(p_hash text,p_response jsonb DEFAULT NULL) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.supplier_quote_access(p_hash,p_response) $$;
REVOKE ALL ON FUNCTION public.supplier_quote_access(text,jsonb) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.supplier_quote_access(text,jsonb) TO service_role;
CREATE TABLE public.purchase_returns(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),purchase_order_id uuid NOT NULL REFERENCES public.purchase_orders(id),material_id uuid NOT NULL REFERENCES public.materials(id),quantity numeric(15,3) NOT NULL CHECK(quantity>0),reason text NOT NULL,operation_key uuid NOT NULL UNIQUE,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.purchase_returns TO authenticated; GRANT ALL ON public.purchase_returns TO service_role;
ALTER TABLE public.purchase_returns ENABLE ROW LEVEL SECURITY;
CREATE POLICY purchase_returns_read ON public.purchase_returns FOR SELECT TO authenticated USING(public.has_permission('suppliers.view'));
CREATE INDEX purchase_returns_po_idx ON public.purchase_returns(purchase_order_id); CREATE INDEX purchase_returns_material_idx ON public.purchase_returns(material_id);
CREATE TABLE public.supplier_invoices(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),purchase_order_id uuid NOT NULL REFERENCES public.purchase_orders(id),supplier_id uuid NOT NULL REFERENCES public.suppliers(id),invoice_number text NOT NULL CHECK(length(trim(invoice_number)) BETWEEN 1 AND 80),invoice_date date NOT NULL,due_date date NOT NULL,subtotal_minor bigint NOT NULL CHECK(subtotal_minor BETWEEN 0 AND 9007199254740991),tax_minor bigint NOT NULL CHECK(tax_minor BETWEEN 0 AND 9007199254740991),delivery_minor bigint NOT NULL CHECK(delivery_minor BETWEEN 0 AND 9007199254740991),discount_minor bigint NOT NULL CHECK(discount_minor BETWEEN 0 AND 9007199254740991),total_minor bigint NOT NULL CHECK(total_minor BETWEEN 1 AND 9007199254740991),credit_minor bigint NOT NULL DEFAULT 0 CHECK(credit_minor BETWEEN 0 AND total_minor),paid_minor bigint NOT NULL DEFAULT 0 CHECK(paid_minor BETWEEN 0 AND total_minor),revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(supplier_id,invoice_number),CHECK(due_date>=invoice_date));
GRANT SELECT ON public.supplier_invoices TO authenticated; GRANT ALL ON public.supplier_invoices TO service_role;
ALTER TABLE public.supplier_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY supplier_invoices_read ON public.supplier_invoices FOR SELECT TO authenticated USING(public.has_permission('finance.view'));
CREATE INDEX supplier_invoices_po_idx ON public.supplier_invoices(purchase_order_id);
CREATE TABLE public.supplier_payments(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),invoice_id uuid NOT NULL REFERENCES public.supplier_invoices(id),supplier_id uuid NOT NULL REFERENCES public.suppliers(id),kind text NOT NULL CHECK(kind IN ('payment','refund','credit')),amount_minor bigint NOT NULL CHECK(amount_minor BETWEEN 1 AND 9007199254740991),reference text NOT NULL CHECK(length(trim(reference)) BETWEEN 1 AND 160),operation_key uuid NOT NULL UNIQUE,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(supplier_id,kind,reference));
GRANT SELECT ON public.supplier_payments TO authenticated; GRANT ALL ON public.supplier_payments TO service_role;
ALTER TABLE public.supplier_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY supplier_payments_read ON public.supplier_payments FOR SELECT TO authenticated USING(public.has_permission('finance.view'));
CREATE INDEX supplier_payments_invoice_idx ON public.supplier_payments(invoice_id);
CREATE FUNCTION hub_private.purchase_reconcile(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE op uuid:=(p->>'operation_key')::uuid; prev public.operation_receipts; po public.purchase_orders; inv public.supplier_invoices; v_id uuid; item jsonb; q numeric; returned numeric; amount bigint; total numeric; action text:=p->>'action';
BEGIN
IF NOT public.has_permission(CASE WHEN action='return' THEN 'suppliers.manage' ELSE 'finance.manage' END) THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF op IS NULL THEN RAISE EXCEPTION 'Retry key required'; END IF; PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0)); SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;
IF prev.id IS NOT NULL THEN IF prev.actor_id IS DISTINCT FROM auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Operation key reused'; END IF; RETURN (prev.result->>'id')::uuid; END IF;
IF action IN ('return','invoice') THEN
SELECT * INTO po FROM public.purchase_orders WHERE id=(p->>'purchase_order_id')::uuid FOR UPDATE;
IF po.id IS NULL OR po.status NOT IN ('partial','received') THEN RAISE EXCEPTION 'Received purchase required'; END IF;
IF action='return' THEN
q:=(p->>'quantity')::numeric; SELECT value INTO item FROM jsonb_array_elements(po.lines) x WHERE x->>'material_id'=p->>'material_id';
SELECT coalesce(sum(quantity),0) INTO returned FROM public.purchase_returns WHERE purchase_order_id=po.id AND material_id=(p->>'material_id')::uuid;
IF q IS NULL OR q<=0 OR q>999999999 OR q<>round(q,3) OR item IS NULL OR q>(item->>'received')::numeric-returned OR length(trim(coalesce(p->>'reason',''))) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Invalid purchase return'; END IF;
PERFORM id FROM public.materials WHERE id=(p->>'material_id')::uuid FOR UPDATE;
PERFORM hub_private.move_stock((p->>'material_id')::uuid,po.warehouse_id,-q,op,'Purchase return',po.id);
INSERT INTO public.purchase_returns(purchase_order_id,material_id,quantity,reason,operation_key) VALUES(po.id,(p->>'material_id')::uuid,q,p->>'reason',op) RETURNING id INTO v_id;
ELSE
IF (p->>'subtotal_minor') IS NULL OR (p->>'tax_minor') IS NULL OR (p->>'delivery_minor') IS NULL OR (p->>'discount_minor') IS NULL THEN RAISE EXCEPTION 'Invoice amounts required'; END IF;
total:=(p->>'subtotal_minor')::numeric+(p->>'tax_minor')::numeric+(p->>'delivery_minor')::numeric-(p->>'discount_minor')::numeric;
IF total<1 OR total>9007199254740991 THEN RAISE EXCEPTION 'Invalid invoice total'; END IF;
INSERT INTO public.supplier_invoices(purchase_order_id,supplier_id,invoice_number,invoice_date,due_date,subtotal_minor,tax_minor,delivery_minor,discount_minor,total_minor) VALUES(po.id,po.supplier_id,trim(p->>'invoice_number'),(p->>'invoice_date')::date,(p->>'due_date')::date,(p->>'subtotal_minor')::bigint,(p->>'tax_minor')::bigint,(p->>'delivery_minor')::bigint,(p->>'discount_minor')::bigint,total::bigint) RETURNING id INTO v_id;
END IF;
ELSIF action IN ('payment','refund','credit') THEN
SELECT * INTO inv FROM public.supplier_invoices WHERE id=(p->>'invoice_id')::uuid FOR UPDATE; amount:=(p->>'amount_minor')::bigint;
IF inv.id IS NULL OR inv.revision IS DISTINCT FROM (p->>'revision')::int OR amount IS NULL OR amount<=0 OR length(trim(coalesce(p->>'reference',''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Invoice changed or invalid payment'; END IF;
IF action='payment' THEN IF amount>inv.total_minor-inv.credit_minor-inv.paid_minor THEN RAISE EXCEPTION 'Payment exceeds outstanding'; END IF; UPDATE public.supplier_invoices SET paid_minor=paid_minor+amount,revision=revision+1,updated_at=now() WHERE id=inv.id;
ELSIF action='refund' THEN IF amount>inv.paid_minor THEN RAISE EXCEPTION 'Refund exceeds paid'; END IF; UPDATE public.supplier_invoices SET paid_minor=paid_minor-amount,revision=revision+1,updated_at=now() WHERE id=inv.id;
ELSE IF amount>inv.total_minor-inv.credit_minor THEN RAISE EXCEPTION 'Credit exceeds invoice'; END IF; UPDATE public.supplier_invoices SET credit_minor=credit_minor+amount,revision=revision+1,updated_at=now() WHERE id=inv.id; END IF;
INSERT INTO public.supplier_payments(invoice_id,supplier_id,kind,amount_minor,reference,operation_key) VALUES(inv.id,inv.supplier_id,action,amount,trim(p->>'reference'),op) RETURNING id INTO v_id;
ELSE RAISE EXCEPTION 'Invalid reconciliation action'; END IF;
INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',v_id)); PERFORM public.hub_audit('purchase.'||action,CASE WHEN action='return' THEN 'purchase_returns' ELSE 'supplier_invoices' END,v_id::text); RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.purchase_reconcile(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.purchase_reconcile(jsonb) TO authenticated;
CREATE FUNCTION public.purchase_reconcile(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.purchase_reconcile(p) $$;
REVOKE ALL ON FUNCTION public.purchase_reconcile(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.purchase_reconcile(jsonb) TO authenticated;