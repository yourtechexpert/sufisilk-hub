DO $fix$ DECLARE def text; BEGIN
SELECT pg_get_functiondef('hub_private.dashboard_activity(date,date)'::regprocedure) INTO def;
def:=replace(def,'reorder_level>0','nullif(reorder_level,'''')::numeric>0'); def:=replace(def,'<m.reorder_level','<nullif(m.reorder_level,'''')::numeric'); EXECUTE def;
SELECT pg_get_functiondef('hub_private.automation_process(integer)'::regprocedure) INTO def;
def:=replace(def,'m.reorder_level>0','nullif(m.reorder_level,'''')::numeric>0'); def:=replace(def,'<m.reorder_level','<nullif(m.reorder_level,'''')::numeric'); EXECUTE def;
END $fix$;
ALTER TABLE public.automation_runs ADD COLUMN error_history jsonb NOT NULL DEFAULT '[]'::jsonb;
UPDATE public.automation_runs SET error_history=jsonb_build_array(jsonb_build_object('attempt',attempts,'code',error_code,'started_at',started_at,'finished_at',finished_at)) WHERE status='failed' AND error_code<>'';
DO $fix$ DECLARE def text; BEGIN
SELECT pg_get_functiondef('hub_private.automation_process(integer)'::regprocedure) INTO def;
def:=replace(def,'status=''failed'',error_code=SQLSTATE,','status=''failed'',error_code=SQLSTATE,error_history=error_history||jsonb_build_array(jsonb_build_object(''attempt'',r.attempts+1,''code'',SQLSTATE,''started_at'',started,''finished_at'',clock_timestamp())),'); EXECUTE def;
END $fix$;
UPDATE public.automation_runs r SET status='queued' FROM public.automation_jobs j WHERE j.id=r.job_id AND j.name='low_stock' AND r.status='failed' AND r.error_code='42883' AND r.attempts=1;
SELECT hub_private.automation_process(5);