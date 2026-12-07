SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
SET ROLE authenticated;
DO $$ DECLARE notice uuid; summary jsonb; BEGIN
SELECT id INTO notice FROM public.business_notifications LIMIT 1;
IF notice IS NULL THEN RAISE EXCEPTION 'TEST FAILED: no persisted events'; END IF;
PERFORM public.mark_notification_read(notice);PERFORM public.mark_notification_read(notice);
IF (SELECT count(*) FROM public.notification_reads WHERE notification_id=notice)<>1 THEN RAISE EXCEPTION 'TEST FAILED: read receipt retry'; END IF;
summary:=public.business_summary();
IF (summary->>'orders')::integer<>1 OR (summary->>'finished_units')::integer<>1 OR (summary->>'payments_minor')::bigint<>11800 THEN RAISE EXCEPTION 'TEST FAILED: aggregate totals'; END IF;
PERFORM public.record_report_export('{"kind":"orders","from":"","to":"","page":0}');
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
DO $$ DECLARE summary jsonb; BEGIN
summary:=public.business_summary();
IF summary->>'orders' IS NOT NULL OR summary->>'payments_minor' IS NOT NULL OR (SELECT count(*) FROM public.business_notifications)<>0 OR (SELECT count(*) FROM public.production_costs)<>0 THEN RAISE EXCEPTION 'TEST FAILED: confidential counts or costs visible to viewer'; END IF;
BEGIN PERFORM public.record_report_export('{"kind":"orders","from":"","to":"","page":0}'); RAISE EXCEPTION 'TEST FAILED: viewer export'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
SELECT 'PASS: persisted business events, per-user read idempotency, real totals, protected costs/counts and authorized report audit' AS result;

INSERT INTO auth.users VALUES('00000000-0000-4000-8000-000000000004','test-finance@example.invalid',now(),now());
INSERT INTO public.profiles(user_id,email,status) VALUES('00000000-0000-4000-8000-000000000004','test-finance@example.invalid','active');
INSERT INTO public.user_roles(user_id,role) VALUES('00000000-0000-4000-8000-000000000004','finance_manager');
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
SET ROLE authenticated;
DO $$ DECLARE m uuid; s uuid;BEGIN SELECT id INTO m FROM public.materials WHERE name='Test oil';SELECT id INTO s FROM public.suppliers WHERE name='Test supplier';PERFORM public.save_register('supplier_quotations',jsonb_build_object('name','Test quotation','supplier_id',s,'material_id',m,'supplier_fragrance_name','Test supplier original','unit_price_minor',125,'minimum_quantity','1','valid_until','2030-01-01','notes','Private internal supplier notes'));END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000004',false);
DO $$ DECLARE choices jsonb; comparison jsonb;BEGIN
choices:=public.reference_choices('materials','Test');IF jsonb_array_length(choices)<>1 OR choices->0 ? 'notes' THEN RAISE EXCEPTION 'TEST FAILED: bounded safe material reference'; END IF;
comparison:=public.compare_supplier_quotes((choices->0->>'id')::uuid,'2026-12-07',0);IF (comparison->>'total')::integer<>1 OR comparison->'rows'->0->'materials'->>'unit'<>'g' OR comparison->'rows'->0 ? 'notes' THEN RAISE EXCEPTION 'TEST FAILED: finance supplier comparison safe projection'; END IF;
END $$;
RESET ROLE;
SELECT 'PASS: finance can compare supplier quotes using safe material names/units without receiving internal notes' AS result;
