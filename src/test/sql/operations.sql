-- All fixtures live only in the disposable database created by scripts/test-database.sh.
INSERT INTO auth.users VALUES('00000000-0000-4000-8000-000000000001','test-owner@example.invalid',now(),now()),('00000000-0000-4000-8000-000000000002','test-viewer@example.invalid',now(),now());
INSERT INTO public.profiles(user_id,email,status) SELECT id,email,'active' FROM auth.users;
INSERT INTO public.user_roles(user_id,role) VALUES('00000000-0000-4000-8000-000000000001','super_admin'),('00000000-0000-4000-8000-000000000002','viewer');
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
SET ROLE authenticated;
DO $$ DECLARE s uuid; m uuid; w uuid; dest uuid; po uuid; op uuid:=gen_random_uuid(); payload jsonb; BEGIN
s:=public.save_supplier('{"name":"Test supplier","business_name":"","contact_person":"","email":"","phone":"","category":"","notes":""}');
m:=public.save_material('{"name":"Test oil","category":"fragrance_oil","unit":"g","notes":"","reorder_level":""}');
w:=public.save_register('warehouses','{"name":"Test A","code":"A","address":"","notes":""}');
dest:=public.save_register('warehouses','{"name":"Test B","code":"B","address":"","notes":""}');
po:=public.purchase_action(jsonb_build_object('action','create','operation_key',gen_random_uuid(),'supplier_id',s,'warehouse_id',w,'notes','','lines',jsonb_build_array(jsonb_build_object('material_id',m,'quantity','10.000','unit_price_minor',125))));
BEGIN PERFORM public.purchase_action(jsonb_build_object('action','receive','id',po,'revision',1,'operation_key',op,'material_id',m,'quantity','3')); RAISE EXCEPTION 'TEST FAILED: unapproved receipt accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
PERFORM public.purchase_action(jsonb_build_object('action','approve','id',po,'revision',1));
payload:=jsonb_build_object('action','receive','id',po,'revision',2,'operation_key',op,'material_id',m,'quantity','3.125');
PERFORM public.purchase_action(payload); PERFORM public.purchase_action(payload);
IF (SELECT quantity FROM public.stock_balances WHERE material_id=m AND warehouse_id=w)<>3.125 OR (SELECT status FROM public.purchase_orders WHERE id=po)<>'partial' THEN RAISE EXCEPTION 'TEST FAILED: receipt/idempotency'; END IF;
BEGIN PERFORM public.purchase_action(jsonb_set(payload,'{quantity}','"4"')); RAISE EXCEPTION 'TEST FAILED: changed retry accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
BEGIN PERFORM public.purchase_action(jsonb_build_object('action','receive','id',po,'revision',3,'operation_key',gen_random_uuid(),'material_id',m,'quantity','8')); RAISE EXCEPTION 'TEST FAILED: excess receipt accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
PERFORM public.purchase_action(jsonb_build_object('action','receive','id',po,'revision',3,'operation_key',gen_random_uuid(),'material_id',m,'quantity','6.875'));
IF (SELECT status FROM public.purchase_orders WHERE id=po)<>'received' THEN RAISE EXCEPTION 'TEST FAILED: completion'; END IF;
payload:=jsonb_build_object('kind','transfer','operation_key',gen_random_uuid(),'material_id',m,'warehouse_id',w,'destination_id',dest,'quantity','2.5','reason','Test transfer');
PERFORM public.stock_action(payload); PERFORM public.stock_action(payload);
IF (SELECT quantity FROM public.stock_balances WHERE material_id=m AND warehouse_id=w)<>7.5 OR (SELECT quantity FROM public.stock_balances WHERE material_id=m AND warehouse_id=dest)<>2.5 THEN RAISE EXCEPTION 'TEST FAILED: transfer/idempotency'; END IF;
BEGIN PERFORM public.stock_action(jsonb_build_object('kind','adjust','operation_key',gen_random_uuid(),'material_id',m,'warehouse_id',w,'quantity','-8','reason','Insufficient')); RAISE EXCEPTION 'TEST FAILED: negative stock'; EXCEPTION WHEN check_violation THEN NULL; END;
IF (SELECT count(*) FROM public.stock_movements)<>4 THEN RAISE EXCEPTION 'TEST FAILED: failed receipt/adjust left ledger rows'; END IF;
BEGIN PERFORM public.save_register('warehouses',jsonb_build_object('id',w,'revision',99,'name','Changed','code','A','address','','notes','')); RAISE EXCEPTION 'TEST FAILED: stale overwrite'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
DO $$ BEGIN
IF (SELECT count(*) FROM public.stock_balances)<>0 OR (SELECT count(*) FROM public.purchase_orders)<>0 THEN RAISE EXCEPTION 'TEST FAILED: viewer can read private operations'; END IF;
BEGIN PERFORM public.save_register('warehouses','{"name":"Unauthorized","code":"BAD","address":"","notes":""}'); RAISE EXCEPTION 'TEST FAILED: viewer write'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
BEGIN INSERT INTO public.stock_balances(material_id,warehouse_id) VALUES(gen_random_uuid(),gen_random_uuid()); RAISE EXCEPTION 'TEST FAILED: direct write'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
DO $$ BEGIN IF has_function_privilege('anon','public.rls_auto_enable()','EXECUTE') OR has_function_privilege('authenticated','public.rls_auto_enable()','EXECUTE') THEN RAISE EXCEPTION 'TEST FAILED: trigger function executable'; END IF; END $$;
SELECT 'PASS: approval, partial/full receipts, retries, changed-key rejection, over-receipt rollback, transfer conservation, negative-stock rollback, revision protection, viewer boundaries and trigger permissions' AS result;
