DO $$ DECLARE def text;BEGIN
SELECT pg_get_functiondef('hub_private.gst_preparation_report(jsonb)'::regprocedure) INTO def;
def:=replace(def,'sum((l->>''sgst_minor'')::numeric) sgst,','sum((l->>''sgst_minor'')::numeric) sgst,sum(coalesce((l->>''utgst_minor'')::numeric,0)) utgst,');
def:=replace(def,'''sgst_minor'',sgst::text,','''sgst_minor'',sgst::text,''utgst_minor'',utgst::text,');
IF position('''utgst_minor'',utgst::text' IN def)=0 THEN RAISE EXCEPTION 'UTGST report replacement not applied';END IF;EXECUTE def;
SELECT pg_get_functiondef('hub_private.finance_summary(date,date)'::regprocedure) INTO def;
def:=replace(def,'''igst_minor'',(SELECT','''utgst_minor'',(SELECT coalesce(sum((l->>''utgst_minor'')::numeric),0)::text FROM public.sales_invoices i CROSS JOIN LATERAL jsonb_array_elements(i.snapshot->''lines'') l WHERE i.invoice_date BETWEEN p_from AND p_to),''igst_minor'',(SELECT');EXECUTE def;
END $$;