CREATE TABLE public.document_settings(id integer PRIMARY KEY DEFAULT 1 CHECK(id=1),legal_name text NOT NULL DEFAULT '',address text NOT NULL DEFAULT '',gstin text NOT NULL DEFAULT '',state_code text NOT NULL DEFAULT '',invoice_prefix text NOT NULL DEFAULT 'INV',credit_prefix text NOT NULL DEFAULT 'CN',signature_name text NOT NULL DEFAULT '',revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.document_settings TO authenticated;GRANT ALL ON public.document_settings TO service_role;
ALTER TABLE public.document_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY document_settings_read ON public.document_settings FOR SELECT TO authenticated USING(public.has_permission('settings.view') OR public.has_permission('orders.view') OR public.has_permission('finance.view'));
INSERT INTO public.document_settings(id) VALUES(1);
CREATE TABLE hub_private.invoice_sequences(financial_year text NOT NULL,kind text NOT NULL,next_number bigint NOT NULL DEFAULT 1,PRIMARY KEY(financial_year,kind));
REVOKE ALL ON hub_private.invoice_sequences FROM PUBLIC,anon,authenticated;GRANT ALL ON hub_private.invoice_sequences TO service_role;
CREATE TABLE public.sales_invoices(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id),invoice_number text NOT NULL UNIQUE CHECK(length(invoice_number)<=16),financial_year text NOT NULL,invoice_date date NOT NULL,snapshot jsonb NOT NULL,total_minor bigint NOT NULL CHECK(total_minor BETWEEN 1 AND 9007199254740991),credited_minor bigint NOT NULL DEFAULT 0 CHECK(credited_minor BETWEEN 0 AND total_minor),revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.sales_invoices TO authenticated;GRANT ALL ON public.sales_invoices TO service_role;
ALTER TABLE public.sales_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY sales_invoices_read ON public.sales_invoices FOR SELECT TO authenticated USING(public.has_permission('orders.view') OR public.has_permission('finance.view'));
CREATE TABLE public.sales_credit_notes(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),invoice_id uuid NOT NULL REFERENCES public.sales_invoices(id),credit_number text NOT NULL UNIQUE CHECK(length(credit_number)<=16),issue_date date NOT NULL,reason text NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 2000),amount_minor bigint NOT NULL CHECK(amount_minor BETWEEN 1 AND 9007199254740991),snapshot jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.sales_credit_notes TO authenticated;GRANT ALL ON public.sales_credit_notes TO service_role;
ALTER TABLE public.sales_credit_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY sales_credit_notes_read ON public.sales_credit_notes FOR SELECT TO authenticated USING(public.has_permission('finance.view'));
CREATE INDEX sales_credit_notes_invoice_idx ON public.sales_credit_notes(invoice_id);
CREATE FUNCTION hub_private.document_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE settings public.document_settings;ord public.orders;customer public.customers;inv public.sales_invoices;op uuid;prev public.operation_receipts;v_id uuid;yr integer;fy text;seq bigint;number text;issued date:=(now() AT TIME ZONE 'Asia/Kolkata')::date;line jsonb;details jsonb;line_values jsonb:='[]';name text;hsn text;subtotal bigint;tax bigint;cgst bigint;sgst bigint;igst bigint;total numeric:=0;credit bigint;kind text:=p->>'action';snapshot jsonb;state text;
BEGIN
IF kind='settings' THEN
IF NOT public.has_permission('settings.manage') THEN RAISE EXCEPTION 'Not authorized';END IF;
SELECT * INTO settings FROM public.document_settings WHERE id=1 FOR UPDATE;
IF settings.revision IS DISTINCT FROM (p->>'revision')::int OR length(trim(coalesce(p->>'legal_name',''))) NOT BETWEEN 1 AND 160 OR length(trim(coalesce(p->>'address',''))) NOT BETWEEN 1 AND 2000 OR (p->>'gstin') !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$' OR (p->>'state_code') !~ '^[0-9]{2}$' OR left(p->>'gstin',2)<>p->>'state_code' OR (p->>'invoice_prefix') !~ '^[A-Z0-9]{1,3}$' OR (p->>'credit_prefix') !~ '^[A-Z0-9]{1,3}$' OR length(trim(coalesce(p->>'signature_name',''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Complete valid legal settings required';END IF;
IF EXISTS(SELECT 1 FROM public.sales_invoices) AND (settings.invoice_prefix<>p->>'invoice_prefix' OR settings.credit_prefix<>p->>'credit_prefix') THEN RAISE EXCEPTION 'Document prefixes locked after first issue';END IF;
UPDATE public.document_settings SET legal_name=p->>'legal_name',address=p->>'address',gstin=p->>'gstin',state_code=p->>'state_code',invoice_prefix=p->>'invoice_prefix',credit_prefix=p->>'credit_prefix',signature_name=p->>'signature_name',revision=revision+1,updated_at=now() WHERE id=1;
PERFORM public.hub_audit('documents.settings_saved','document_settings','1');RETURN NULL;
END IF;
IF NOT public.has_permission('finance.manage') THEN RAISE EXCEPTION 'Not authorized';END IF;
op:=(p->>'operation_key')::uuid;IF op IS NULL THEN RAISE EXCEPTION 'Retry key required';END IF;PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0));SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;
IF prev.id IS NOT NULL THEN IF prev.actor_id IS DISTINCT FROM auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Retry payload changed';END IF;RETURN (prev.result->>'id')::uuid;END IF;
SELECT * INTO settings FROM public.document_settings WHERE id=1 FOR SHARE;
IF settings.legal_name='' OR settings.address='' OR settings.gstin='' OR settings.signature_name='' THEN RAISE EXCEPTION 'Configure actual legal business details first';END IF;
yr:=extract(year FROM issued)::int-CASE WHEN extract(month FROM issued)<4 THEN 1 ELSE 0 END;fy:=right(yr::text,2)||right((yr+1)::text,2);
INSERT INTO hub_private.invoice_sequences(financial_year,kind) VALUES(fy,kind) ON CONFLICT DO NOTHING;
SELECT next_number INTO seq FROM hub_private.invoice_sequences WHERE financial_year=fy AND invoice_sequences.kind=kind FOR UPDATE;IF seq>999999 THEN RAISE EXCEPTION 'Number series exhausted';END IF;
number:=(CASE WHEN kind='invoice' THEN settings.invoice_prefix ELSE settings.credit_prefix END)||'/'||fy||'/'||lpad(seq::text,6,'0');
IF kind='invoice' THEN
SELECT * INTO ord FROM public.orders WHERE id=(p->>'order_id')::uuid FOR UPDATE;IF ord.id IS NULL OR ord.status IN ('draft','cancelled') THEN RAISE EXCEPTION 'Confirmed order required';END IF;
SELECT * INTO inv FROM public.sales_invoices WHERE order_id=ord.id;IF inv.id IS NOT NULL THEN RAISE EXCEPTION 'Invoice already issued';END IF;
SELECT * INTO customer FROM public.customers WHERE id=ord.customer_id;
state:=p->>'recipient_state_code';IF state !~ '^[0-9]{2}$' OR length(trim(coalesce(p->>'recipient_state_name',''))) NOT BETWEEN 1 AND 160 OR length(trim(coalesce(p->>'delivery_address',''))) NOT BETWEEN 1 AND 2000 OR customer.name='' OR customer.address='' OR (customer.gstin<>'' AND left(customer.gstin,2)<>state) THEN RAISE EXCEPTION 'Complete recipient and delivery details required';END IF;
FOR line IN SELECT value FROM jsonb_array_elements(ord.lines) LOOP
SELECT pr.name||' · '||v.size,pr.content->'hub_catalogue' INTO name,details FROM public.product_variations v JOIN public.products pr ON pr.id=v.product_id WHERE v.id=(line->>'variation_id')::uuid;
hsn:=details->>'hsn';IF hsn IS NULL OR hsn !~ '^([0-9]{4}|[0-9]{6}|[0-9]{8})$' THEN RAISE EXCEPTION 'Every product needs an actual HSN';END IF;
IF details->>'gst_bps' IS NOT NULL AND (details->>'gst_bps')::int<>(line->>'tax_bps')::int THEN RAISE EXCEPTION 'Order GST differs from approved product metadata';END IF;
subtotal:=(line->>'quantity')::bigint*(line->>'unit_price_minor')::bigint;tax:=(line->>'tax_minor')::bigint;
IF state=settings.state_code THEN cgst:=tax/2;sgst:=tax-cgst;igst:=0;ELSE cgst:=0;sgst:=0;igst:=tax;END IF;
line_values:=line_values||jsonb_build_array(line||jsonb_build_object('name',name,'hsn',hsn,'uqc','NOS','subtotal_minor',subtotal,'cgst_minor',cgst,'sgst_minor',sgst,'igst_minor',igst));total:=total+subtotal+tax;
END LOOP;
IF total<>ord.total_minor OR total<=0 THEN RAISE EXCEPTION 'Invoice totals do not match order';END IF;
snapshot:=jsonb_build_object('seller',to_jsonb(settings)-'created_at'-'updated_at','recipient',jsonb_build_object('name',customer.name,'address',customer.address,'gstin',customer.gstin,'state_code',state,'state_name',p->>'recipient_state_name','delivery_address',p->>'delivery_address'),'lines',line_values,'order_number','ORD-'||ord.number,'order_id',ord.id,'channel',ord.channel,'payment_method',ord.payment_method,'reverse_charge',false,'total_minor',ord.total_minor);
INSERT INTO public.sales_invoices(order_id,invoice_number,financial_year,invoice_date,snapshot,total_minor) VALUES(ord.id,number,fy,issued,snapshot,ord.total_minor) RETURNING id INTO v_id;
ELSIF kind='credit' THEN
SELECT * INTO inv FROM public.sales_invoices WHERE id=(p->>'invoice_id')::uuid FOR UPDATE;credit:=(p->>'amount_minor')::bigint;
IF inv.id IS NULL OR inv.revision IS DISTINCT FROM (p->>'revision')::int OR credit IS NULL OR credit<=0 OR credit>inv.total_minor-inv.credited_minor OR length(trim(coalesce(p->>'reason',''))) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Invalid credit or changed invoice';END IF;
INSERT INTO public.sales_credit_notes(invoice_id,credit_number,issue_date,reason,amount_minor,snapshot) VALUES(inv.id,number,issued,p->>'reason',credit,jsonb_build_object('invoice_number',inv.invoice_number,'invoice_date',inv.invoice_date,'invoice',inv.snapshot,'amount_minor',credit,'reason',p->>'reason')) RETURNING id INTO v_id;
UPDATE public.sales_invoices SET credited_minor=credited_minor+credit,revision=revision+1,updated_at=now() WHERE id=inv.id;
ELSE RAISE EXCEPTION 'Invalid document action';END IF;
UPDATE hub_private.invoice_sequences SET next_number=next_number+1 WHERE financial_year=fy AND invoice_sequences.kind=kind;
INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',v_id));PERFORM public.hub_audit('documents.'||kind,'sales_invoices',v_id::text);RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.document_action(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.document_action(jsonb) TO authenticated;
CREATE FUNCTION public.document_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.document_action(p) $$;
REVOKE ALL ON FUNCTION public.document_action(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.document_action(jsonb) TO authenticated;