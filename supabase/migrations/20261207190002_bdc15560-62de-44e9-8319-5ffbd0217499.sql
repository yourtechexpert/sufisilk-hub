CREATE FUNCTION public.hub_finished_input_guard(p jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$ BEGIN IF p->>'action' IN ('adjust','transfer','create_count') AND coalesce(p->>'quantity','') !~ '^-?[0-9]{1,7}$' THEN RAISE EXCEPTION 'Whole units required'; END IF; RETURN true; END $$;
REVOKE ALL ON FUNCTION public.hub_finished_input_guard(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.hub_finished_input_guard(jsonb) TO authenticated,service_role;
DO $fix$ DECLARE def text; BEGIN
SELECT pg_get_functiondef('hub_private.finished_stock_action(jsonb)'::regprocedure) INTO def;
def:=replace(def,'IF op IS NULL THEN', 'PERFORM public.hub_finished_input_guard(p); IF op IS NULL THEN'); EXECUTE def;
SELECT pg_get_functiondef('hub_private.dashboard_activity(date,date)'::regprocedure) INTO def;
def:=replace(def,$a$status IN ('confirmed','picking','packing','packed')$a$,$a$status IN ('confirmed','picked','packed')$a$);
def:=replace(def,'CASE WHEN bool_and(cost_known) THEN','CASE WHEN coalesce(bool_and(cost_known),true) THEN'); EXECUTE def;
SELECT pg_get_functiondef('hub_private.automation_process(integer)'::regprocedure) INTO def;
def:=replace(def,'affected:=affected+1;','PERFORM public.hub_audit(''cms.scheduled_published'',''cms_entries'',c.id::text); affected:=affected+1;'); EXECUTE def;
END $fix$;
CREATE FUNCTION public.hub_work_numeric_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ DECLARE k text; BEGIN
FOREACH k IN ARRAY ARRAY['cost_minor','price_minor','lead_days'] LOOP
IF NEW.details ? k AND coalesce(NEW.details->>k,'') !~ '^[0-9]{1,16}$' THEN RAISE EXCEPTION 'Whole minor units or days required'; END IF;
END LOOP; RETURN NEW; END $$;
CREATE TRIGGER work_numeric_guard BEFORE INSERT OR UPDATE ON public.work_records FOR EACH ROW EXECUTE FUNCTION public.hub_work_numeric_guard();