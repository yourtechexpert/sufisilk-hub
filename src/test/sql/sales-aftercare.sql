RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);SELECT set_config('request.jwt.claim.role','authenticated',false);SET ROLE authenticated;
DO $$ DECLARE ord public.orders; ret uuid; payload jsonb; qty_before int; w uuid; v uuid; customer uuid;cod uuid; BEGIN
SELECT * INTO ord FROM public.orders WHERE status='delivered' LIMIT 1;v:=(ord.lines->0->>'variation_id')::uuid;w:=ord.warehouse_id;customer:=ord.customer_id;
SELECT quantity INTO qty_before FROM public.finished_balances WHERE variation_id=v AND warehouse_id=w;
payload:=jsonb_build_object('action','request','operation_key',gen_random_uuid(),'order_id',ord.id,'kind','customer','reason','Local inspected return','lines',jsonb_build_array(jsonb_build_object('variation_id',v,'quantity',1)));ret:=public.sales_aftercare(payload);PERFORM public.sales_aftercare(payload);
IF (SELECT quantity FROM public.finished_balances WHERE variation_id=v AND warehouse_id=w)<>qty_before THEN RAISE EXCEPTION 'Request restocked before inspection';END IF;
BEGIN PERFORM public.sales_aftercare(jsonb_set(payload,'{operation_key}',to_jsonb(gen_random_uuid())));RAISE EXCEPTION 'TEST FAILED: double return quantities';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
BEGIN PERFORM public.sales_aftercare(jsonb_build_object('action','receive','operation_key',gen_random_uuid(),'id',ret,'revision',1,'scans',jsonb_build_array(jsonb_build_object('barcode','WRONG','quantity',1))));RAISE EXCEPTION 'TEST FAILED: wrong return barcode';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
PERFORM public.sales_aftercare(jsonb_build_object('action','receive','operation_key',gen_random_uuid(),'id',ret,'revision',1,'scans',jsonb_build_array(jsonb_build_object('barcode','TEST-50','quantity',1))));
BEGIN PERFORM public.order_action(jsonb_build_object('action','payment','operation_key',gen_random_uuid(),'id',ord.id,'revision',ord.revision,'kind','refund','amount_minor',100,'reference','BEFORE-QC'));RAISE EXCEPTION 'TEST FAILED: unapproved refund';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
payload:=jsonb_build_object('action','approve','operation_key',gen_random_uuid(),'id',ret,'revision',2,'notes','Sealed goods inspected');PERFORM public.sales_aftercare(payload);PERFORM public.sales_aftercare(payload);
IF (SELECT quantity FROM public.finished_balances WHERE variation_id=v AND warehouse_id=w)<>qty_before+1 THEN RAISE EXCEPTION 'Return restock duplicate';END IF;
PERFORM public.order_action(jsonb_build_object('action','payment','operation_key',gen_random_uuid(),'id',ord.id,'revision',ord.revision,'kind','refund','amount_minor',11800,'reference','LOCAL-RETURN-REFUND'));
cod:=public.order_action(jsonb_build_object('action','create','operation_key',gen_random_uuid(),'customer_id',customer,'warehouse_id',w,'channel','manual','payment_method','cod','notes','Local COD test','lines',jsonb_build_array(jsonb_build_object('variation_id',v,'quantity',1,'tax_bps',1800))));
PERFORM public.order_action(jsonb_build_object('action','advance','id',cod,'revision',1));FOR i IN 2..3 LOOP PERFORM public.order_action(jsonb_build_object('action','advance','id',cod,'revision',i,'scans',jsonb_build_array(jsonb_build_object('barcode','TEST-50','quantity',1))));END LOOP;
PERFORM public.order_action(jsonb_build_object('action','ship','id',cod,'revision',4,'courier','Local courier','awb','COD-LOCAL','tracking_url','https://example.invalid/track'));
ret:=public.sales_aftercare(jsonb_build_object('action','request','operation_key',gen_random_uuid(),'order_id',cod,'kind','rto','reason','Local failed delivery','lines',jsonb_build_array(jsonb_build_object('variation_id',v,'quantity',1))));
PERFORM public.sales_aftercare(jsonb_build_object('action','cancel','operation_key',gen_random_uuid(),'id',ret,'revision',1));
BEGIN PERFORM public.sales_aftercare(jsonb_build_object('action','cod','operation_key',gen_random_uuid(),'order_id',cod,'gross_minor',11800,'fee_minor',100,'net_minor',11700,'reference','BEFORE-DELIVERY'));RAISE EXCEPTION 'TEST FAILED: COD before delivery';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
PERFORM public.order_action(jsonb_build_object('action','advance','id',cod,'revision',5));
payload:=jsonb_build_object('action','cod','operation_key',gen_random_uuid(),'order_id',cod,'gross_minor',11800,'fee_minor',100,'net_minor',11700,'reference','LOCAL-COD-BANK');PERFORM public.sales_aftercare(payload);PERFORM public.sales_aftercare(payload);
IF (SELECT paid_minor FROM public.orders WHERE id=cod)<>11800 OR (SELECT count(*) FROM public.cod_settlements WHERE order_id=cod)<>1 OR NOT EXISTS(SELECT 1 FROM public.expenses WHERE reference='LOCAL-COD-BANK' AND amount_minor=100) THEN RAISE EXCEPTION 'COD reconciliation failed';END IF;
END $$;
RESET ROLE;
\echo PASS: return quantities, barcode receipt, QC-only restock, approved refund entitlement, RTO request and actual COD fee/remittance reconciliation

RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);SET ROLE authenticated;
DO $$ DECLARE ord public.orders;ret uuid;BEGIN
SELECT * INTO ord FROM public.orders WHERE notes='Concurrent isolated order';
PERFORM public.order_action(jsonb_build_object('action','advance','id',ord.id,'revision',1));
FOR i IN 2..3 LOOP PERFORM public.order_action(jsonb_build_object('action','advance','id',ord.id,'revision',i,'scans',jsonb_build_array(jsonb_build_object('barcode','TEST-50','quantity',1))));END LOOP;
PERFORM public.order_action(jsonb_build_object('action','payment','id',ord.id,'revision',4,'operation_key',gen_random_uuid(),'kind','receipt','amount_minor',11800,'reference','Local RTO prepaid'));
PERFORM public.order_action(jsonb_build_object('action','ship','id',ord.id,'revision',5,'courier','Local courier','awb','LOCAL-RTO','tracking_url','https://example.invalid/track'));
ret:=public.sales_aftercare(jsonb_build_object('action','request','operation_key',gen_random_uuid(),'order_id',ord.id,'kind','rto','reason','Undeliverable shipment','lines',jsonb_build_array(jsonb_build_object('variation_id',ord.lines->0->>'variation_id','quantity',1))));
PERFORM public.sales_aftercare(jsonb_build_object('action','receive','operation_key',gen_random_uuid(),'id',ret,'revision',1,'scans',jsonb_build_array(jsonb_build_object('barcode','TEST-50','quantity',1))));
IF (SELECT status FROM public.orders WHERE id=ord.id)<>'rto' THEN RAISE EXCEPTION 'RTO order status missing';END IF;
BEGIN PERFORM public.order_action(jsonb_build_object('action','advance','id',ord.id,'revision',7));RAISE EXCEPTION 'TEST FAILED: RTO marked delivered';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
PERFORM public.sales_aftercare(jsonb_build_object('action','approve','operation_key',gen_random_uuid(),'id',ret,'revision',2,'notes','Sealed RTO inspection accepted'));
PERFORM public.order_action(jsonb_build_object('action','payment','id',ord.id,'revision',7,'operation_key',gen_random_uuid(),'kind','refund','amount_minor',11800,'reference','Local RTO refund'));
IF (SELECT paid_minor FROM public.orders WHERE id=ord.id)<>0 THEN RAISE EXCEPTION 'RTO refund failed';END IF;
END $$;
RESET ROLE;
\echo PASS: physically received RTO cannot become delivery, and inspected RTO permits recorded refund

SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);SET ROLE authenticated;
DO $$ DECLARE v jsonb;BEGIN v:=public.finance_summary('2026-01-01','2026-12-31');IF (v->>'cod_remittance_minor')::numeric<>11700 OR (v->>'cod_fees_minor')::numeric<>100 OR (v->>'cgst_minor')::numeric<>900 OR jsonb_array_length(v->'channels')<>1 THEN RAISE EXCEPTION 'Recorded finance summary failed';END IF;END $$;
RESET ROLE;
\echo PASS: private recorded finance summary uses actual COD and issued tax figures
