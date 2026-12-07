CREATE EXTENSION IF NOT EXISTS pg_cron;
ALTER TABLE public.business_notifications ADD COLUMN event_key text;
CREATE UNIQUE INDEX notification_event_key_unique ON public.business_notifications(event_key) WHERE event_key IS NOT NULL;
CREATE TABLE public.automation_jobs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL UNIQUE CHECK(name IN ('low_stock','material_expiry','quality_reminder','compliance_expiry','cms_publication')),enabled boolean NOT NULL DEFAULT true,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.automation_jobs TO authenticated; GRANT ALL ON public.automation_jobs TO service_role;
ALTER TABLE public.automation_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY automation_jobs_read ON public.automation_jobs FOR SELECT TO authenticated USING(public.has_permission('settings.view'));
CREATE TRIGGER automation_jobs_touch BEFORE UPDATE ON public.automation_jobs FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
INSERT INTO public.automation_jobs(name) VALUES('low_stock'),('material_expiry'),('quality_reminder'),('compliance_expiry'),('cms_publication');
CREATE TABLE public.automation_runs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),job_id uuid NOT NULL REFERENCES public.automation_jobs(id),dedupe_key text NOT NULL UNIQUE,status text NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','succeeded','failed','cancelled')),attempts integer NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 3),affected_records integer NOT NULL DEFAULT 0,error_code text NOT NULL DEFAULT '',started_at timestamptz,finished_at timestamptz,duration_ms integer,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.automation_runs TO authenticated; GRANT ALL ON public.automation_runs TO service_role;
ALTER TABLE public.automation_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY automation_runs_read ON public.automation_runs FOR SELECT TO authenticated USING(public.has_permission('settings.view'));
CREATE INDEX automation_queue_idx ON public.automation_runs(status,created_at,id); CREATE INDEX automation_runs_job_idx ON public.automation_runs(job_id,created_at,id);
CREATE TRIGGER automation_runs_touch BEFORE UPDATE ON public.automation_runs FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();
CREATE FUNCTION hub_private.automation_process(p_limit integer DEFAULT 5) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.automation_runs; j public.automation_jobs; started timestamptz; affected integer; processed integer:=0; day date:=(now() AT TIME ZONE 'Asia/Kolkata')::date; c public.cms_entries;
BEGIN
IF p_limit NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'Invalid batch size'; END IF;
FOR r IN SELECT * FROM public.automation_runs WHERE status='queued' AND attempts<3 ORDER BY created_at,id LIMIT p_limit FOR UPDATE SKIP LOCKED LOOP
SELECT * INTO j FROM public.automation_jobs WHERE id=r.job_id FOR SHARE;
IF NOT j.enabled THEN UPDATE public.automation_runs SET status='cancelled',finished_at=clock_timestamp() WHERE id=r.id; CONTINUE; END IF;
started:=clock_timestamp(); affected:=0; UPDATE public.automation_runs SET attempts=attempts+1,started_at=started,error_code='' WHERE id=r.id;
BEGIN
IF j.name='low_stock' THEN
INSERT INTO public.business_notifications(title,entity,entity_id,audience_permission,event_key)
SELECT 'Material below reorder level: '||m.name,'materials',m.id,'inventory.view','low-stock:'||m.id||':'||day FROM public.materials m WHERE m.active AND m.reorder_level>0 AND coalesce((SELECT sum(quantity) FROM public.stock_balances b WHERE b.material_id=m.id),0)<m.reorder_level ON CONFLICT DO NOTHING;
GET DIAGNOSTICS affected=ROW_COUNT;
ELSIF j.name='material_expiry' THEN
INSERT INTO public.business_notifications(title,entity,entity_id,audience_permission,event_key)
SELECT 'Material lot expiring or expired: '||l.lot_code,'material_lots',l.id,'inventory.view','lot-expiry:'||l.id||':'||day FROM public.material_lots l WHERE l.expiry_date<=day+30 AND l.quality_status<>'rejected' AND EXISTS(SELECT 1 FROM public.lot_balances b WHERE b.lot_id=l.id AND b.quantity>0) ON CONFLICT DO NOTHING;
GET DIAGNOSTICS affected=ROW_COUNT;
ELSIF j.name='quality_reminder' THEN
INSERT INTO public.business_notifications(title,entity,entity_id,audience_permission,event_key)
SELECT 'Quality review remains pending: '||b.batch_code,'production_batches',b.id,'manufacturing.manage','quality-reminder:'||b.id||':'||day FROM public.production_batches b WHERE b.status='quality' ON CONFLICT DO NOTHING;
GET DIAGNOSTICS affected=ROW_COUNT;
ELSIF j.name='compliance_expiry' THEN
INSERT INTO public.business_notifications(title,entity,entity_id,audience_permission,event_key)
SELECT 'Private compliance document due for review: '||d.title,'compliance_documents',d.id,'settings.view','compliance-expiry:'||d.id||':'||day FROM public.compliance_documents d WHERE d.expiry_date<=day+30 ON CONFLICT DO NOTHING;
GET DIAGNOSTICS affected=ROW_COUNT;
ELSIF j.name='cms_publication' THEN
FOR c IN SELECT * FROM public.cms_entries WHERE status='scheduled' AND publish_at<=now() AND approval_reference<>'' ORDER BY publish_at,id LIMIT 100 FOR UPDATE SKIP LOCKED LOOP
INSERT INTO public.cms_revisions(entry_id,revision,snapshot,actor_id) VALUES(c.id,c.revision,to_jsonb(c),NULL);
UPDATE public.cms_entries SET status='published',revision=revision+1 WHERE id=c.id;
INSERT INTO public.business_notifications(title,entity,entity_id,audience_permission,event_key) VALUES('Reviewed content published in Hub: '||c.title,'cms_entries',c.id,'content.manage','cms-published:'||c.id||':'||c.revision) ON CONFLICT DO NOTHING;
affected:=affected+1;
END LOOP;
ELSE RAISE EXCEPTION 'Unsupported job'; END IF;
UPDATE public.automation_runs SET status='succeeded',affected_records=affected,finished_at=clock_timestamp(),duration_ms=greatest(0,(extract(epoch FROM (clock_timestamp()-started))*1000)::integer) WHERE id=r.id;
EXCEPTION WHEN OTHERS THEN UPDATE public.automation_runs SET status='failed',error_code=SQLSTATE,finished_at=clock_timestamp(),duration_ms=greatest(0,(extract(epoch FROM (clock_timestamp()-started))*1000)::integer) WHERE id=r.id;
END;
processed:=processed+1;
END LOOP;
RETURN processed;
END $$;
REVOKE ALL ON FUNCTION hub_private.automation_process(integer) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION hub_private.automation_process(integer) TO service_role;
CREATE FUNCTION hub_private.automation_tick() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT pg_try_advisory_xact_lock(hashtextextended('sufisilk-hourly-automation',0)) THEN RETURN 0; END IF;
INSERT INTO public.automation_runs(job_id,dedupe_key) SELECT id,'hour:'||id||':'||to_char(now() AT TIME ZONE 'UTC','YYYY-MM-DD-HH24') FROM public.automation_jobs WHERE enabled ON CONFLICT(dedupe_key) DO NOTHING;
RETURN hub_private.automation_process(10);
END $$;
REVOKE ALL ON FUNCTION hub_private.automation_tick() FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION hub_private.automation_tick() TO service_role;
CREATE FUNCTION hub_private.automation_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE j public.automation_jobs; r public.automation_runs; v uuid; act text:=p->>'action'; op uuid; BEGIN
IF NOT public.has_permission('settings.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF act='retry' THEN
SELECT * INTO r FROM public.automation_runs WHERE id=(p->>'id')::uuid FOR UPDATE;
IF r.id IS NULL OR r.status<>'failed' OR r.attempts>=3 THEN RAISE EXCEPTION 'Run not retryable'; END IF;
SELECT * INTO j FROM public.automation_jobs WHERE id=r.job_id FOR SHARE; IF NOT j.enabled THEN RAISE EXCEPTION 'Job paused'; END IF;
UPDATE public.automation_runs SET status='queued',error_code='' WHERE id=r.id; v:=r.id;
ELSIF act IN ('pause','resume','run') THEN
SELECT * INTO j FROM public.automation_jobs WHERE id=(p->>'id')::uuid FOR UPDATE; IF j.id IS NULL THEN RAISE EXCEPTION 'Unknown job'; END IF;
IF act='run' THEN
IF NOT j.enabled THEN RAISE EXCEPTION 'Job paused'; END IF;
op:=(p->>'operation_key')::uuid; IF op IS NULL THEN RAISE EXCEPTION 'Retry key required'; END IF;
INSERT INTO public.automation_runs(job_id,dedupe_key) VALUES(j.id,'manual:'||j.id||':'||auth.uid()||':'||op) ON CONFLICT(dedupe_key) DO NOTHING;
SELECT id INTO v FROM public.automation_runs WHERE dedupe_key='manual:'||j.id||':'||auth.uid()||':'||op;
ELSE UPDATE public.automation_jobs SET enabled=act='resume' WHERE id=j.id; v:=j.id; END IF;
ELSE RAISE EXCEPTION 'Invalid automation action'; END IF;
PERFORM public.hub_audit('automation.'||act,'automation_jobs',j.id::text); RETURN v;
END $$;
REVOKE ALL ON FUNCTION hub_private.automation_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.automation_action(jsonb) TO authenticated;
CREATE FUNCTION public.automation_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.automation_action(p) $$;
REVOKE ALL ON FUNCTION public.automation_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.automation_action(jsonb) TO authenticated;
SELECT cron.schedule('sufisilk-hourly-automation','0 * * * *','SELECT hub_private.automation_tick();');