-- All records below exist only in the disposable database.
RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);SET ROLE authenticated;
DO $$ DECLARE rule uuid;pr jsonb;before jsonb;old public.gst_tax_rules;BEGIN
IF hub_private.document_number('SS','2627',1,'{PREFIX}/{FY}/{SEQ:5}')<>'SS/26-27/00001' OR hub_private.document_number('CN','2627',1,'SS/{PREFIX}/{FY}/{SEQ:3}')<>'SS/CN/26-27/001' THEN RAISE EXCEPTION 'Suggested financial year numbering mismatch';END IF;
BEGIN PERFORM hub_private.document_number('SS','2627',100000,'{PREFIX}/{FY}/{SEQ:5}');RAISE EXCEPTION 'TEST FAILED: sequence overflow';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
IF NOT public.gstin_valid('09AAQPF3523M2ZC') OR public.gstin_valid('09AAQPF3523M2ZA') THEN RAISE EXCEPTION 'GSTIN checksum failed';END IF;
pr:=public.business_profile_read();
SELECT snapshot INTO before FROM public.sales_invoices ORDER BY created_at LIMIT 1;
PERFORM public.business_profile_save(pr||jsonb_build_object('action','settings','gstin','09AAQPF3523M2ZC','state_code','09','address','New local legal address','profile',(pr->'profile')||jsonb_build_object('pan','AAQPF3523M')));
IF (SELECT snapshot FROM public.sales_invoices ORDER BY created_at LIMIT 1) IS DISTINCT FROM before THEN RAISE EXCEPTION 'Legal profile update changed issued invoice';END IF;

IF (public.gst_preparation_report('{"from":"2026-01-01","to":"2026-12-31","channel":"","warehouse_id":"","page":0}')->>'invoice_total_minor')::bigint<>11800 THEN RAISE EXCEPTION 'GST preparation must use issued invoice snapshot totals';END IF;

BEGIN PERFORM public.business_profile_save(jsonb_build_object('revision',999));RAISE EXCEPTION 'TEST FAILED: stale profile';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
BEGIN PERFORM public.gst_rule_save('{"name":"No approval","classification":"hsn","code":"330300","gst_bps":1800,"cess_bps":0,"treatment":"taxable","pricing_mode":"exclusive","effective_from":"2026-01-01","effective_until":"","approval_reference":"","status":"approved"}');RAISE EXCEPTION 'TEST FAILED: unapproved rule';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
rule:=public.gst_rule_save('{"name":"Local GST rule","classification":"hsn","code":"330300","gst_bps":1800,"cess_bps":0,"treatment":"taxable","pricing_mode":"exclusive","effective_from":"2026-01-01","effective_until":"","approval_reference":"Local accountant evidence","status":"approved"}');SELECT * INTO old FROM public.gst_tax_rules WHERE id=rule;
BEGIN PERFORM public.gst_rule_save(to_jsonb(old)||'{"status":"approved","gst_bps":2800}');RAISE EXCEPTION 'TEST FAILED: mutable approval';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
PERFORM public.gst_rule_save(to_jsonb(old)||'{"status":"retired","gst_bps":2800}');IF (SELECT gst_bps FROM public.gst_tax_rules WHERE id=rule)<>1800 THEN RAISE EXCEPTION 'Retirement modified approved tax';END IF;
BEGIN PERFORM public.gst_rule_save(to_jsonb(old)||jsonb_build_object('revision',2,'status','draft'));RAISE EXCEPTION 'TEST FAILED: retired tax rule revived';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
IF EXISTS(SELECT 1 FROM public.sales_invoices WHERE snapshot->'lines'->0->>'tax_rule_id' IS NULL) THEN RAISE EXCEPTION 'Invoice missing approved tax provenance';END IF;
IF EXISTS(SELECT 1 FROM public.sales_invoices WHERE snapshot->'seller' ? 'profile') THEN RAISE EXCEPTION 'Private profile leaked into document snapshots';END IF;
BEGIN PERFORM public.compliance_record('{"category":"gst","title":"Missing actual upload","storage_path":"compliance/00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002.pdf","original_name":"test.pdf","mime_type":"application/pdf","bytes":100,"expiry_date":"","notes":""}');RAISE EXCEPTION 'TEST FAILED: metadata without actual upload';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);SET ROLE authenticated;
DO $$ BEGIN
BEGIN PERFORM public.business_profile_save('{"revision":1}');RAISE EXCEPTION 'TEST FAILED: viewer profile write';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
BEGIN PERFORM public.gst_rule_save('{}');RAISE EXCEPTION 'TEST FAILED: viewer tax write';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
BEGIN PERFORM profile FROM public.document_settings;RAISE EXCEPTION 'TEST FAILED: direct private profile read';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $$;
RESET ROLE;
\echo PASS: GSTIN checksum, profile revision/permission guard, accountant approval, immutable retirement, private seller projection and real-upload requirement
