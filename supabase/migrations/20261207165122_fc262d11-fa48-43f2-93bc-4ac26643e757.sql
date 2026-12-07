DO $fix$ DECLARE def text;BEGIN
SELECT pg_get_functiondef('hub_private.reference_choices(text,text)'::regprocedure) INTO def;
def:=replace(def,'allowed boolean; result jsonb;','allowed boolean; result jsonb; extra_filter text;');
def:=replace(def,$a$EXECUTE format('select coalesce$a$,$a$extra_filter:=CASE WHEN p_kind IN ('materials','warehouses','suppliers','customers') THEN 'active and ' WHEN p_kind='products' THEN 'status<>''archived'' and ' ELSE '' END;
EXECUTE format('select coalesce$a$);
def:=replace(def,$a$where position(lower($1)$a$,$a$where %sposition(lower($1)$a$);
def:=replace(def,'table_name,name_column,name_column) INTO result','table_name,extra_filter,name_column,name_column) INTO result');EXECUTE def;
SELECT pg_get_functiondef('hub_private.publish_catalogue(jsonb)'::regprocedure) INTO def;
def:=replace(def,$a$OR length(image#>>'{}')>2000$a$,$a$OR length(image#>>'{}')>2000 OR image#>>'{}' ~ '^https://[^/]*@'$a$);EXECUTE def;
END $fix$;
CREATE FUNCTION hub_private.finished_stock_page(p_q text,p_page integer) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ DECLARE result jsonb;BEGIN
IF NOT public.has_permission('inventory.view') OR length(p_q)>100 THEN RAISE EXCEPTION 'Not authorized'; END IF;
SELECT jsonb_build_object('total',(SELECT count(*) FROM public.finished_balances b JOIN public.product_variations v ON v.id=b.variation_id WHERE position(lower(p_q) in lower(v.sku))>0),'rows',coalesce((SELECT jsonb_agg(row_data) FROM (SELECT jsonb_build_object('id',b.id,'name',v.sku||' · '||v.size,'reserved',b.reserved,'available',b.quantity-b.reserved,'warehouse',w.name,'variation_id',v.id,'created_at',b.created_at) AS row_data FROM public.finished_balances b JOIN public.product_variations v ON v.id=b.variation_id JOIN public.warehouses w ON w.id=b.warehouse_id WHERE position(lower(p_q) in lower(v.sku))>0 ORDER BY b.created_at DESC,b.id LIMIT 25 OFFSET greatest(0,least(p_page,10000))*25) page),'[]'::jsonb)) INTO result;RETURN result;END $$;
REVOKE ALL ON FUNCTION hub_private.finished_stock_page(text,integer) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.finished_stock_page(text,integer) TO authenticated;
CREATE FUNCTION public.finished_stock_page(p_q text DEFAULT '',p_page integer DEFAULT 0) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.finished_stock_page(p_q,p_page) $$;
REVOKE ALL ON FUNCTION public.finished_stock_page(text,integer) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.finished_stock_page(text,integer) TO authenticated;