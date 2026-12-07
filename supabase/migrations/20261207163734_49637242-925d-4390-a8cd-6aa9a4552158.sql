CREATE FUNCTION hub_private.record_report_export(p jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE perm text; BEGIN
perm:=CASE p->>'kind' WHEN 'orders' THEN 'orders.view' WHEN 'expenses' THEN 'finance.view' WHEN 'payments' THEN 'finance.view' WHEN 'purchases' THEN 'suppliers.view' WHEN 'production' THEN 'manufacturing.manage' WHEN 'inventory' THEN 'inventory.view' END;
IF perm IS NULL OR NOT public.has_permission('reports.view') OR NOT public.has_permission(perm) THEN RAISE EXCEPTION 'Not authorized'; END IF;
PERFORM public.hub_audit('report.page_export','reports',p->>'kind',jsonb_build_object('from',p->>'from','to',p->>'to','page',p->>'page')); END $$;
REVOKE ALL ON FUNCTION hub_private.record_report_export(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.record_report_export(jsonb) TO authenticated;
CREATE FUNCTION public.record_report_export(p jsonb) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.record_report_export(p) $$;
REVOKE ALL ON FUNCTION public.record_report_export(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.record_report_export(jsonb) TO authenticated;