-- Local-only purchasing acceptance. No production fixtures.
RESET ROLE;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
SELECT set_config('request.jwt.claim.role','authenticated',false);
SET ROLE authenticated;
DO $$ DECLARE s uuid; competitor uuid; m uuid; w uuid; po uuid; req uuid; inv uuid; payload jsonb; op uuid; BEGIN
s:=public.save_supplier('{"name":"Local supplier link","business_name":"","contact_person":"","email":"","phone":"","category":"","notes":""}');
competitor:=public.save_supplier('{"name":"Local competitor","business_name":"","contact_person":"","email":"","phone":"","category":"","notes":""}');
m:=public.save_material('{"name":"Local linking oil","category":"fragrance_oil","unit":"g","notes":"","reorder_level":""}');
w:=public.save_register('warehouses','{"name":"Local return warehouse","code":"RET","address":"","notes":""}');
PERFORM public.save_register('supplier_quotations',jsonb_build_object('name','Own ref','supplier_id',s,'material_id',m,'supplier_fragrance_name','Original','unit_price_minor',125,'minimum_quantity','1','valid_until','2099-01-01','notes',''));
PERFORM public.save_register('supplier_quotations',jsonb_build_object('name','Other ref','supplier_id',competitor,'material_id',m,'supplier_fragrance_name','Competitor secret','unit_price_minor',999,'minimum_quantity','1','valid_until','2099-01-01','notes',''));
req:=public.quotation_request_action(jsonb_build_object('action','create','supplier_id',s,'title','Local request','days',7,'token_hash',repeat('a',64),'items',jsonb_build_array(jsonb_build_object('material_id',m,'quantity','2'))));
IF (SELECT items->0->>'reference_price_minor' FROM public.quotation_requests WHERE id=req)<>'125' THEN RAISE EXCEPTION 'Own reference snapshot failed'; END IF;
po:=public.purchase_action(jsonb_build_object('action','create','operation_key',gen_random_uuid(),'supplier_id',s,'warehouse_id',w,'notes','Return test','lines',jsonb_build_array(jsonb_build_object('material_id',m,'quantity','10','unit_price_minor',125))));
PERFORM public.purchase_action(jsonb_build_object('action','approve','id',po,'revision',1));
PERFORM public.purchase_action(jsonb_build_object('action','receive','id',po,'revision',2,'operation_key',gen_random_uuid(),'material_id',m,'quantity','10'));
payload:=jsonb_build_object('action','return','operation_key',gen_random_uuid(),'purchase_order_id',po,'material_id',m,'quantity','2','reason','Damaged');
PERFORM public.purchase_reconcile(payload); PERFORM public.purchase_reconcile(payload);
IF (SELECT quantity FROM public.stock_balances WHERE material_id=m AND warehouse_id=w)<>8 THEN RAISE EXCEPTION 'Return duplicated stock removal'; END IF;
BEGIN PERFORM public.purchase_reconcile(jsonb_set(jsonb_set(payload,'{operation_key}',to_jsonb(gen_random_uuid())), '{quantity}','"9"')); RAISE EXCEPTION 'TEST FAILED: excessive return'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
inv:=public.purchase_reconcile(jsonb_build_object('action','invoice','operation_key',gen_random_uuid(),'purchase_order_id',po,'invoice_number','INV-LOCAL','invoice_date','2026-12-07','due_date','2026-12-14','subtotal_minor',1250,'tax_minor',225,'delivery_minor',25,'discount_minor',0));
payload:=jsonb_build_object('action','payment','operation_key',gen_random_uuid(),'invoice_id',inv,'revision',1,'amount_minor',1000,'reference','BANK-LOCAL');PERFORM public.purchase_reconcile(payload);PERFORM public.purchase_reconcile(payload);
IF (SELECT paid_minor FROM public.supplier_invoices WHERE id=inv)<>1000 THEN RAISE EXCEPTION 'Payment duplicated'; END IF;
BEGIN PERFORM public.purchase_reconcile(jsonb_build_object('action','payment','operation_key',gen_random_uuid(),'invoice_id',inv,'revision',2,'amount_minor',501,'reference','EXCESS')); RAISE EXCEPTION 'TEST FAILED: overpayment'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
PERFORM public.purchase_reconcile(jsonb_build_object('action','credit','operation_key',gen_random_uuid(),'invoice_id',inv,'revision',2,'amount_minor',700,'reference','CREDIT-LOCAL'));
PERFORM public.purchase_reconcile(jsonb_build_object('action','refund','operation_key',gen_random_uuid(),'invoice_id',inv,'revision',3,'amount_minor',200,'reference','REFUND-LOCAL'));
IF (SELECT total_minor-credit_minor-paid_minor FROM public.supplier_invoices WHERE id=inv)<>0 THEN RAISE EXCEPTION 'Credit/refund reconciliation failed'; END IF;
END $$;
RESET ROLE; SELECT set_config('request.jwt.claim.role','service_role',false); SET ROLE service_role;
DO $$ DECLARE v jsonb; payload jsonb; m uuid; BEGIN
v:=public.supplier_quote_access(repeat('a',64));
IF v::text LIKE '%Competitor%' OR v::text LIKE '%999%' OR v ? 'supplier_id' OR v ? 'token_hash' THEN RAISE EXCEPTION 'Supplier privacy failed'; END IF;
m:=(v->'items'->0->>'material_id')::uuid;
payload:=jsonb_build_object('lines',jsonb_build_array(jsonb_build_object('material_id',m,'unit_price_minor',NULL,'minimum_quantity',NULL,'valid_until',NULL,'supplier_fragrance_name','Original','remarks','Sample available')),'remarks','No price yet');
PERFORM public.supplier_quote_access(repeat('a',64),payload); PERFORM public.supplier_quote_access(repeat('a',64),payload);
IF (SELECT count(*) FROM public.quotation_responses WHERE remarks='No price yet')<>1 THEN RAISE EXCEPTION 'Supplier retry duplicated'; END IF;
BEGIN PERFORM public.supplier_quote_access(repeat('b',64)); RAISE EXCEPTION 'TEST FAILED: wrong capability accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
END $$;
RESET ROLE; SELECT set_config('request.jwt.claim.role','authenticated',false); SET ROLE authenticated;
DO $$ DECLARE req public.quotation_requests; BEGIN
SELECT * INTO req FROM public.quotation_requests WHERE title='Local request';
PERFORM public.quotation_request_action(jsonb_build_object('action','revoke','id',req.id,'revision',req.revision));
IF has_function_privilege('anon','public.supplier_quote_access(text,jsonb)','EXECUTE') OR has_function_privilege('authenticated','public.supplier_quote_access(text,jsonb)','EXECUTE') OR has_table_privilege('authenticated','hub_private.quotation_tokens','SELECT') THEN RAISE EXCEPTION 'Capability boundary failed'; END IF;
IF (SELECT count(*) FROM public.quotation_revisions)<2 THEN RAISE EXCEPTION 'Quotation history missing'; END IF;
END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.role','service_role',false);SET ROLE service_role;
DO $$ BEGIN BEGIN PERFORM public.supplier_quote_access(repeat('a',64)); RAISE EXCEPTION 'TEST FAILED: revoked capability accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;END $$;
RESET ROLE; SELECT set_config('request.jwt.claim.role','authenticated',false);
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false); SET ROLE authenticated;
DO $$ BEGIN IF EXISTS(SELECT 1 FROM public.supplier_invoices) OR EXISTS(SELECT 1 FROM public.quotation_requests) THEN RAISE EXCEPTION 'Viewer read protected records'; END IF; END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
\echo PASS: private supplier capabilities, price history, return stock and supplier reconciliation

RESET ROLE;SELECT set_config('request.jwt.claim.role','authenticated',false);SET ROLE authenticated;
DO $$ DECLARE s uuid; m uuid; BEGIN
s:=(SELECT id FROM public.suppliers WHERE name='Local supplier link');m:=(SELECT id FROM public.materials WHERE name='Local linking oil');
PERFORM public.quotation_request_action(jsonb_build_object('action','create','supplier_id',s,'title',repeat('R',160),'days',7,'token_hash',repeat('c',64),'items',jsonb_build_array(jsonb_build_object('material_id',m,'quantity','1'))));
END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.role','service_role',false);SET ROLE service_role;
DO $$ DECLARE m uuid; BEGIN m:=(public.supplier_quote_access(repeat('c',64))->'items'->0->>'material_id')::uuid;
PERFORM public.supplier_quote_access(repeat('c',64),jsonb_build_object('lines',jsonb_build_array(jsonb_build_object('material_id',m,'unit_price_minor',200,'minimum_quantity','0.125','valid_until','2099-01-01','supplier_fragrance_name','Original revised','remarks','Confirmed')),'remarks',''));
END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.role','authenticated',false);SET ROLE authenticated;
DO $$ DECLARE r public.quotation_requests; BEGIN SELECT * INTO r FROM public.quotation_requests WHERE title=repeat('R',160);
IF (SELECT unit_price_minor FROM public.supplier_quotations WHERE supplier_id=r.supplier_id AND active)=200 THEN RAISE EXCEPTION 'Suggestion approved itself';END IF;
PERFORM public.quotation_request_action(jsonb_build_object('action','review','id',r.id,'revision',r.revision,'accept_prices',true,'notes','Checked revised price'));
IF (SELECT count(*) FROM public.supplier_quotations WHERE supplier_id=r.supplier_id AND active)<>1 OR (SELECT unit_price_minor FROM public.supplier_quotations WHERE supplier_id=r.supplier_id AND active)<>200 OR NOT EXISTS(SELECT 1 FROM public.supplier_quotations WHERE supplier_id=r.supplier_id AND unit_price_minor=125 AND NOT active) THEN RAISE EXCEPTION 'Price history/acceptance failed';END IF;
END $$;
RESET ROLE;UPDATE public.quotation_requests SET expires_at=now()-interval '1 day' WHERE title=repeat('R',160);
SELECT set_config('request.jwt.claim.role','service_role',false);SET ROLE service_role;
DO $$ BEGIN BEGIN PERFORM public.supplier_quote_access(repeat('c',64));RAISE EXCEPTION 'TEST FAILED: expired link allowed';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF;END;END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.role','authenticated',false);
\echo PASS: supplier price suggestions require review, preserve references, retain full titles and expire
