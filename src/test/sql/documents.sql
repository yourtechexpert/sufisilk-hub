-- Only in the disposable test database: reset supplied production configuration to test missing-value guards.
RESET ROLE;DELETE FROM public.gst_tax_rules;UPDATE public.document_settings SET legal_name='',address='',gstin='',state_code='',signature_name='',revision=1;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);SELECT set_config('request.jwt.claim.role','authenticated',false);SET ROLE authenticated;
DO $$ DECLARE ord uuid; invoice uuid; payload jsonb; credit_payload jsonb; product uuid; rev int; BEGIN
SELECT id INTO ord FROM public.orders WHERE status='delivered' LIMIT 1;
payload:=jsonb_build_object('action','invoice','operation_key',gen_random_uuid(),'order_id',ord,'recipient_state_code','27','recipient_state_name','Local test state','delivery_address','Local test delivery','ordinary_domestic',true);
BEGIN PERFORM public.document_action(payload);RAISE EXCEPTION 'TEST FAILED: unconfigured legal seller';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
PERFORM public.document_action('{"action":"settings","revision":1,"legal_name":"Local test legal seller","address":"Local test address","gstin":"27AAAAA0000A1Z2","state_code":"27","invoice_prefix":"INV","credit_prefix":"CN","signature_name":"Local test signatory"}');
BEGIN PERFORM public.document_action(payload);RAISE EXCEPTION 'TEST FAILED: missing product HSN';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
SELECT product_id INTO product FROM public.product_variations WHERE sku='TEST-50';SELECT revision INTO rev FROM public.products WHERE id=product;
PERFORM public.save_catalogue_details(jsonb_build_object('id',product,'revision',rev,'details',jsonb_build_object('hsn','330300','gst_bps',1800)));
BEGIN PERFORM public.document_action(payload);RAISE EXCEPTION 'TEST FAILED: missing accountant-approved tax rule';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
PERFORM public.gst_rule_save('{"name":"Local invoice GST","classification":"hsn","code":"330300","gst_bps":1800,"cess_bps":0,"treatment":"taxable","pricing_mode":"exclusive","effective_from":"2025-01-01","effective_until":"","approval_reference":"Isolated accountant evidence","status":"approved"}');
BEGIN PERFORM public.document_action(payload-'ordinary_domestic');RAISE EXCEPTION 'TEST FAILED: domestic confirmation omitted';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
invoice:=public.document_action(payload);PERFORM public.document_action(payload);
IF (SELECT count(*) FROM public.sales_invoices WHERE order_id=ord)<>1 OR (SELECT snapshot->'lines'->0->>'cgst_minor' FROM public.sales_invoices WHERE id=invoice)<>'900' OR (SELECT snapshot->'lines'->0->>'sgst_minor' FROM public.sales_invoices WHERE id=invoice)<>'900' OR (SELECT total_minor FROM public.sales_invoices WHERE id=invoice)<>11800 THEN RAISE EXCEPTION 'Invoice snapshot/tax/retry failed';END IF;
BEGIN PERFORM public.document_action(jsonb_set(payload,'{operation_key}',to_jsonb(gen_random_uuid())));RAISE EXCEPTION 'TEST FAILED: duplicate invoice';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
credit_payload:=jsonb_build_object('action','credit','operation_key',gen_random_uuid(),'invoice_id',invoice,'revision',1,'amount_minor',500,'reason','Local accounting adjustment');PERFORM public.document_action(credit_payload);PERFORM public.document_action(credit_payload);
IF (SELECT credited_minor FROM public.sales_invoices WHERE id=invoice)<>500 THEN RAISE EXCEPTION 'Credit retry duplicated';END IF;
BEGIN PERFORM public.document_action(jsonb_build_object('action','credit','operation_key',gen_random_uuid(),'invoice_id',invoice,'revision',2,'amount_minor',11800,'reason','Excessive credit'));RAISE EXCEPTION 'TEST FAILED: credit exceeds invoice';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
IF (SELECT paid_minor FROM public.orders WHERE id=ord)<>11800 THEN RAISE EXCEPTION 'Accounting credit changed real payment balance';END IF;
IF EXISTS(SELECT 1 FROM public.sales_invoices WHERE length(invoice_number)>16) THEN RAISE EXCEPTION 'Document numbering too long';END IF;
END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);SET ROLE authenticated;
DO $$ BEGIN IF EXISTS(SELECT 1 FROM public.sales_invoices) OR EXISTS(SELECT 1 FROM public.sales_credit_notes) THEN RAISE EXCEPTION 'Viewer read legal customer documents';END IF;END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
\echo PASS: actual legal details required, HSN/tax validation, immutable issued invoices, retry-safe credits and private reads
