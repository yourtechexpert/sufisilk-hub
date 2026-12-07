CREATE FUNCTION hub_private.save_catalogue_details(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE old public.products; d jsonb:=p->'details'; k text; val jsonb; entry jsonb; url text;BEGIN
PERFORM pg_advisory_xact_lock(71412026);IF NOT public.has_permission('catalog.edit') THEN RAISE EXCEPTION 'Not authorized'; END IF;
SELECT * INTO old FROM public.products WHERE id=(p->>'id')::uuid FOR UPDATE;IF old.id IS NULL OR old.revision IS DISTINCT FROM (p->>'revision')::int OR old.status<>'draft' THEN RAISE EXCEPTION 'Editable current draft required';END IF;
IF jsonb_typeof(d) IS DISTINCT FROM 'object' OR d::text IS NULL OR octet_length(d::text)>100000 THEN RAISE EXCEPTION 'Invalid catalogue details';END IF;
FOR k,val IN SELECT key,value FROM jsonb_each(d) LOOP
IF k IN ('categories','collections','fragrance_families','fragrance_notes','attributes','images') THEN
IF jsonb_typeof(val) IS DISTINCT FROM 'array' OR jsonb_array_length(val)>50 THEN RAISE EXCEPTION 'Invalid catalogue list';END IF;
FOR entry IN SELECT value FROM jsonb_array_elements(val) LOOP
IF jsonb_typeof(entry) IS DISTINCT FROM 'string' OR length(entry#>>'{}') NOT BETWEEN 1 AND (CASE WHEN k='images' THEN 2000 ELSE 160 END) THEN RAISE EXCEPTION 'Invalid catalogue value';END IF;
IF k='images' THEN url:=entry#>>'{}';IF url !~ '^https://[^/@?#[:space:]]+[^[:space:]]*$' OR url ~* '/storage/v1/object/sign/|[?&](token|signature|x-amz-signature)=' THEN RAISE EXCEPTION 'Permanent public image URL required';END IF;END IF;
END LOOP;
ELSIF k IN ('gender','ingredients','hsn','seo_title','seo_description') THEN
IF jsonb_typeof(val) IS DISTINCT FROM 'string' OR length(val#>>'{}')>(CASE WHEN k='ingredients' THEN 50000 WHEN k='seo_description' THEN 500 ELSE 160 END) THEN RAISE EXCEPTION 'Invalid catalogue text';END IF;
IF k='hsn' AND (val#>>'{}') !~ '^([0-9]{4}|[0-9]{6}|[0-9]{8})?$' THEN RAISE EXCEPTION 'Invalid HSN';END IF;
ELSIF k='gst_bps' THEN IF jsonb_typeof(val) IS DISTINCT FROM 'number' OR (val#>>'{}')::numeric NOT BETWEEN 0 AND 10000 OR (val#>>'{}')::numeric<>trunc((val#>>'{}')::numeric) THEN RAISE EXCEPTION 'Invalid GST rate';END IF;
ELSE RAISE EXCEPTION 'Unknown catalogue field';END IF;
END LOOP;
INSERT INTO public.product_revisions(product_id,revision,snapshot,actor_id) VALUES(old.id,old.revision,to_jsonb(old),auth.uid());
UPDATE public.products SET content=content||jsonb_build_object('hub_catalogue',d),revision=revision+1,updated_at=now() WHERE id=old.id;
PERFORM public.hub_audit('catalogue.details_saved','products',old.id::text);RETURN old.id;
END $$;
REVOKE ALL ON FUNCTION hub_private.save_catalogue_details(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.save_catalogue_details(jsonb) TO authenticated;
CREATE FUNCTION public.save_catalogue_details(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.save_catalogue_details(p) $$;
REVOKE ALL ON FUNCTION public.save_catalogue_details(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.save_catalogue_details(jsonb) TO authenticated;
CREATE FUNCTION hub_private.catalogue_batch(p jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE record jsonb; v_id uuid; old public.products; result jsonb:='[]';op uuid:=(p->>'operation_key')::uuid;prev public.operation_receipts;BEGIN
IF NOT public.has_permission('catalog.import') THEN RAISE EXCEPTION 'Not authorized';END IF;PERFORM pg_advisory_xact_lock(71412026);IF op IS NULL THEN RAISE EXCEPTION 'Retry key required';END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0));SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;IF prev.id IS NOT NULL THEN IF prev.actor_id IS DISTINCT FROM auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Retry payload changed';END IF;RETURN prev.result;END IF;
IF jsonb_typeof(p->'records') IS DISTINCT FROM 'array' OR jsonb_array_length(p->'records') NOT BETWEEN 1 AND 50 OR octet_length((p->'records')::text)>3000000 THEN RAISE EXCEPTION 'Import batch exceeds limits';END IF;
IF (SELECT count(DISTINCT x->>'slug') FROM jsonb_array_elements(p->'records') x)<>jsonb_array_length(p->'records') THEN RAISE EXCEPTION 'Duplicate slugs';END IF;
FOR record IN SELECT value FROM jsonb_array_elements(p->'records') LOOP
IF length(coalesce(record->>'description',''))>50000 OR length(coalesce(record->>'short_description',''))>2000 THEN RAISE EXCEPTION 'Description exceeds limits';END IF;
v_id:=hub_private.save_product_draft(record);result:=result||jsonb_build_array(v_id);
END LOOP;
INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,result);PERFORM public.hub_audit('catalogue.batch_saved','products',op::text,jsonb_build_object('count',jsonb_array_length(result)));RETURN result;
END $$;
REVOKE ALL ON FUNCTION hub_private.catalogue_batch(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.catalogue_batch(jsonb) TO authenticated;
CREATE FUNCTION public.catalogue_batch(p jsonb) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.catalogue_batch(p) $$;
REVOKE ALL ON FUNCTION public.catalogue_batch(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.catalogue_batch(jsonb) TO authenticated;
CREATE FUNCTION hub_private.catalogue_lifecycle(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE old public.products;v_id uuid;BEGIN
PERFORM pg_advisory_xact_lock(71412026);IF NOT public.has_permission(CASE WHEN p->>'action'='archive' THEN 'catalog.archive' ELSE 'catalog.create' END) THEN RAISE EXCEPTION 'Not authorized';END IF;
SELECT * INTO old FROM public.products WHERE id=(p->>'id')::uuid FOR UPDATE;IF old.id IS NULL OR old.revision IS DISTINCT FROM (p->>'revision')::int THEN RAISE EXCEPTION 'Record changed';END IF;
IF p->>'action'='archive' AND old.status='draft' THEN
UPDATE public.product_variations SET active=false,pricing_approved=false,revision=revision+1 WHERE product_id=old.id;
INSERT INTO public.product_revisions(product_id,revision,snapshot,actor_id) VALUES(old.id,old.revision,to_jsonb(old),auth.uid());UPDATE public.products SET status='archived',revision=revision+1,updated_at=now() WHERE id=old.id;v_id:=old.id;
ELSIF p->>'action'='duplicate' THEN
v_id:=hub_private.save_product_draft(jsonb_build_object('name',p->>'name','slug',p->>'slug','product_type',old.product_type,'description',old.description,'short_description',old.short_description));UPDATE public.products SET content=old.content WHERE id=v_id;
ELSE RAISE EXCEPTION 'Withdraw published products before archive';END IF;
PERFORM public.hub_audit('catalogue.'||(p->>'action'),'products',v_id::text);RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.catalogue_lifecycle(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.catalogue_lifecycle(jsonb) TO authenticated;
CREATE FUNCTION public.catalogue_lifecycle(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.catalogue_lifecycle(p) $$;
REVOKE ALL ON FUNCTION public.catalogue_lifecycle(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.catalogue_lifecycle(jsonb) TO authenticated;
CREATE FUNCTION hub_private.catalogue_export_audit(p_ids uuid[]) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF NOT public.has_permission('catalog.export') OR coalesce(array_length(p_ids,1),0) NOT BETWEEN 1 AND 50 THEN RAISE EXCEPTION 'Not authorized or invalid export';END IF;IF (SELECT count(*) FROM public.products WHERE id=ANY(p_ids))<>array_length(p_ids,1) THEN RAISE EXCEPTION 'Invalid export selection';END IF;PERFORM public.hub_audit('catalogue.export_prepared','products',NULL,jsonb_build_object('count',array_length(p_ids,1)));END $$;
REVOKE ALL ON FUNCTION hub_private.catalogue_export_audit(uuid[]) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.catalogue_export_audit(uuid[]) TO authenticated;
CREATE FUNCTION public.catalogue_export_audit(p_ids uuid[]) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.catalogue_export_audit(p_ids) $$;
REVOKE ALL ON FUNCTION public.catalogue_export_audit(uuid[]) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.catalogue_export_audit(uuid[]) TO authenticated;
DO $$ DECLARE def text;BEGIN SELECT pg_get_functiondef('hub_private.variation_action(jsonb)'::regprocedure) INTO def;def:=replace(def,'UPDATE public.product_variations SET pricing_approved=true','IF EXISTS(SELECT 1 FROM public.products WHERE id=old.product_id AND status=''archived'') THEN RAISE EXCEPTION ''Archived product cannot be approved'';END IF; UPDATE public.product_variations SET pricing_approved=true');EXECUTE def;
SELECT pg_get_functiondef('hub_private.order_action(jsonb)'::regprocedure) INTO def;def:=replace(def,'AND active AND pricing_approved FOR SHARE','AND active AND pricing_approved AND EXISTS(SELECT 1 FROM public.products WHERE id=product_id AND status<>''archived'') FOR SHARE');EXECUTE def;END $$;