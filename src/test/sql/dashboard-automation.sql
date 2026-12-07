-- Date boundary fixtures are local-only, not commercial order acceptance fixtures.
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
DO $$ DECLARE c uuid; w uuid; o uuid; BEGIN
SELECT id INTO c FROM public.customers LIMIT 1; SELECT id INTO w FROM public.warehouses WHERE code='A';
INSERT INTO public.orders(customer_id,warehouse_id,channel,payment_method,status,lines,total_minor,created_at) VALUES(c,w,'manual','prepaid','picked','[]',10000,'2031-12-31T18:30:00Z') RETURNING id INTO o;
INSERT INTO public.orders(customer_id,warehouse_id,channel,payment_method,status,lines,total_minor,created_at) VALUES(c,w,'wholesale','prepaid','confirmed','[]',20000,'2032-01-01T18:29:59.999Z'),(c,w,'manual','prepaid','cancelled','[]',50000,'2032-01-01T00:00:00Z'),(c,w,'manual','prepaid','draft','[]',60000,'2032-01-01T18:30:00Z');
INSERT INTO public.payment_records(order_id,operation_key,kind,amount_minor,reference,actor_id,created_at) VALUES(o,gen_random_uuid(),'receipt',1234,'Actual local receipt',auth.uid(),'2031-12-31T18:30:00Z'),(o,gen_random_uuid(),'refund',234,'Actual local refund',auth.uid(),'2032-01-01T18:29:59.999Z'),(o,gen_random_uuid(),'receipt',9999,'Outside day',auth.uid(),'2032-01-01T18:30:00Z');
INSERT INTO public.expenses(name,category,amount_minor,expense_date,active) VALUES('Date expense','other',300,'2032-01-01',true),('Inactive expense','other',900,'2032-01-01',false);
END $$;
SET ROLE authenticated;
DO $$ DECLARE r jsonb; BEGIN
r:=public.dashboard_activity('2032-01-01','2032-01-01');
IF (r->>'orders')::integer<>2 OR (r->>'order_value_minor')::bigint<>30000 OR (r->>'receipts_minor')::bigint<>1234 OR (r->>'refunds_minor')::bigint<>234 OR (r->>'expenses_minor')::bigint<>300 THEN RAISE EXCEPTION 'TEST FAILED: dashboard India boundary/cancellation/receipt/refund/active expense totals: %',r; END IF;
IF (r->>'pending_shipments')::integer<2 OR jsonb_array_length(r->'channels')<>2 THEN RAISE EXCEPTION 'TEST FAILED: pending picked shipments or channel groups'; END IF;
BEGIN PERFORM public.dashboard_activity('2032-01-02','2032-01-01'); RAISE EXCEPTION 'TEST FAILED: reversed dashboard range'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
BEGIN PERFORM public.dashboard_activity('2020-01-01','2032-01-01'); RAISE EXCEPTION 'TEST FAILED: unbounded dashboard range'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
DO $$ DECLARE r jsonb; BEGIN r:=public.dashboard_activity('2032-01-01','2032-01-01'); IF r->>'orders' IS NOT NULL OR r->>'receipts_minor' IS NOT NULL OR r->>'channels' IS NOT NULL OR r->>'raw_value_minor' IS NOT NULL THEN RAISE EXCEPTION 'TEST FAILED: restricted dashboard data'; END IF;
BEGIN PERFORM public.automation_action(jsonb_build_object('action','run','id',gen_random_uuid(),'operation_key',gen_random_uuid())); RAISE EXCEPTION 'TEST FAILED: viewer queued job'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
IF (SELECT count(*) FROM public.automation_jobs)<>0 OR (SELECT count(*) FROM public.automation_runs)<>0 THEN RAISE EXCEPTION 'TEST FAILED: viewer job disclosure'; END IF;
END $$;
RESET ROLE;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
SET ROLE authenticated;
DO $$ DECLARE c uuid; BEGIN
PERFORM public.save_material('{"name":"Isolated reminder material","category":"fragrance_oil","unit":"g","reorder_level":"5","notes":""}');
c:=public.save_cms_draft('{"title":"Scheduled reviewed content","content_key":"isolated.scheduled","body":"Original scheduled full text"}');
PERFORM public.cms_action(jsonb_build_object('action','submit','id',c,'revision',1));
PERFORM public.cms_action(jsonb_build_object('action','approve','id',c,'revision',2,'approval_reference','Local authorized review'));
BEGIN PERFORM public.cms_action(jsonb_build_object('action','schedule','id',c,'revision',3,'publish_at',now()-interval '1 minute')); RAISE EXCEPTION 'TEST FAILED: past schedule'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
PERFORM public.cms_action(jsonb_build_object('action','schedule','id',c,'revision',3,'publish_at',now()+interval '1 hour'));
END $$;
RESET ROLE;
-- Advance only isolated fixture time; native cron is not mocked as executed.
UPDATE public.cms_entries SET publish_at=now()-interval '1 minute' WHERE content_key='isolated.scheduled';
SELECT hub_private.automation_tick();
DO $$ DECLARE before_count integer; BEGIN
IF (SELECT count(*) FROM public.automation_runs WHERE status='succeeded')<>5 OR EXISTS(SELECT 1 FROM public.automation_runs WHERE status='failed') THEN RAISE EXCEPTION 'TEST FAILED: actual local dispatcher outcomes'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.business_notifications WHERE title='Material below reorder level: Isolated reminder material' AND event_key IS NOT NULL) THEN RAISE EXCEPTION 'TEST FAILED: real low stock reminder'; END IF;
IF (SELECT status FROM public.cms_entries WHERE content_key='isolated.scheduled')<>'published' OR NOT EXISTS(SELECT 1 FROM public.audit_logs WHERE action='cms.scheduled_published') THEN RAISE EXCEPTION 'TEST FAILED: reviewed content job/audit'; END IF;
SELECT count(*) INTO before_count FROM public.business_notifications;PERFORM hub_private.automation_tick();
IF (SELECT count(*) FROM public.automation_runs)<>5 OR (SELECT count(*) FROM public.business_notifications)<>before_count THEN RAISE EXCEPTION 'TEST FAILED: hourly dispatch dedupe'; END IF;
END $$;
SET ROLE authenticated;
DO $$ DECLARE j uuid; r uuid; key uuid:=gen_random_uuid(); BEGIN
SELECT id INTO j FROM public.automation_jobs WHERE name='low_stock';
r:=public.automation_action(jsonb_build_object('action','run','id',j,'operation_key',key));
IF public.automation_action(jsonb_build_object('action','run','id',j,'operation_key',key))<>r THEN RAISE EXCEPTION 'TEST FAILED: manual job retry key'; END IF;
PERFORM public.automation_action(jsonb_build_object('action','pause','id',j));
BEGIN PERFORM public.automation_action(jsonb_build_object('action','run','id',j,'operation_key',gen_random_uuid())); RAISE EXCEPTION 'TEST FAILED: queued paused job'; EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
SELECT hub_private.automation_process(10);
DO $$ BEGIN IF (SELECT status FROM public.automation_runs WHERE dedupe_key LIKE 'manual:%')<>'cancelled' THEN RAISE EXCEPTION 'TEST FAILED: paused queued work ran'; END IF; END $$;
-- Induce a local-only failure to verify durable failures/retry limits and no partial notification writes.
CREATE FUNCTION public.test_fail_notification() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.event_key LIKE 'low-stock:%' THEN RAISE EXCEPTION 'Local failure containing confidential text'; END IF; RETURN NEW; END $$;
CREATE TRIGGER test_notification_failure BEFORE INSERT ON public.business_notifications FOR EACH ROW EXECUTE FUNCTION public.test_fail_notification();
SET ROLE authenticated;
DO $$ DECLARE j uuid; BEGIN SELECT id INTO j FROM public.automation_jobs WHERE name='low_stock';PERFORM public.automation_action(jsonb_build_object('action','resume','id',j));PERFORM public.automation_action(jsonb_build_object('action','run','id',j,'operation_key',gen_random_uuid()));END $$;
RESET ROLE;
SELECT hub_private.automation_process(10);
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM public.automation_runs WHERE status='failed' AND attempts=1 AND error_code='P0001') OR EXISTS(SELECT 1 FROM public.automation_runs WHERE error_code LIKE '%confidential%') OR NOT EXISTS(SELECT 1 FROM public.automation_runs WHERE status='failed' AND jsonb_array_length(error_history)=1) THEN RAISE EXCEPTION 'TEST FAILED: failure record sanitization'; END IF; END $$;
SET ROLE authenticated;
DO $$ DECLARE r uuid; BEGIN SELECT id INTO r FROM public.automation_runs WHERE status='failed'; PERFORM public.automation_action(jsonb_build_object('action','retry','id',r));END $$;
RESET ROLE;
SELECT hub_private.automation_process(10);
SET ROLE authenticated;
DO $$ DECLARE r uuid; BEGIN SELECT id INTO r FROM public.automation_runs WHERE status='failed'; PERFORM public.automation_action(jsonb_build_object('action','retry','id',r));END $$;
RESET ROLE;
SELECT hub_private.automation_process(10);
SET ROLE authenticated;
DO $$ DECLARE r uuid; BEGIN SELECT id INTO r FROM public.automation_runs WHERE status='failed';BEGIN PERFORM public.automation_action(jsonb_build_object('action','retry','id',r));RAISE EXCEPTION 'TEST FAILED: fourth attempt allowed';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;END $$;
RESET ROLE;
DROP TRIGGER test_notification_failure ON public.business_notifications;
DROP FUNCTION public.test_fail_notification();
DO $$ BEGIN IF has_function_privilege('anon','public.dashboard_activity(date,date)','EXECUTE') OR has_function_privilege('authenticated','hub_private.automation_process(integer)','EXECUTE') OR has_table_privilege('authenticated','public.work_records','INSERT') THEN RAISE EXCEPTION 'TEST FAILED: private grants'; END IF;END $$;
SELECT 'PASS: India day boundaries, real receipts/refunds, current picked shipments, permission-redacted dashboard; actual local durable task outcomes/dedupe/pause/retries/sanitized failures/reviewed scheduled content' AS result;
