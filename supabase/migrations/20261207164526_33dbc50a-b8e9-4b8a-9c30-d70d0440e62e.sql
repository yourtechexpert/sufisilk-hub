DO $fix$ DECLARE def text; fn text; BEGIN FOREACH fn IN ARRAY ARRAY['hub_private.variation_action(jsonb)','hub_private.publish_catalogue(jsonb)','hub_private.save_product_draft(jsonb)'] LOOP SELECT pg_get_functiondef(fn::regprocedure) INTO def; def:=regexp_replace(def,'BEGIN','BEGIN PERFORM pg_advisory_xact_lock(71412026);','i'); EXECUTE def; END LOOP; END $fix$;
CREATE FUNCTION hub_private.read_public_catalogue(p_slug text,p_page integer) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT coalesce(jsonb_agg(row_data),'[]'::jsonb) FROM (
SELECT jsonb_build_object('id',c.id,'slug',c.slug,'name',c.projection->>'name','description',c.projection->>'description','images',c.projection->'images','variations',coalesce((SELECT jsonb_agg(jsonb_build_object('id',v.id,'sku',v.sku,'size',v.size,'active',true,'selling_price_minor',v.selling_price_minor,'available',EXISTS(SELECT 1 FROM public.finished_balances b WHERE b.variation_id=v.id AND b.quantity>b.reserved)) ORDER BY v.sku) FROM public.product_variations v WHERE v.product_id=c.id AND v.active AND v.pricing_approved),'[]'::jsonb)) AS row_data
FROM public.public_catalogue c WHERE c.status='published' AND (p_slug='' OR c.slug=left(p_slug,180)) ORDER BY c.slug LIMIT 25 OFFSET greatest(0,least(p_page,10000))*25
) page;
$$;
REVOKE ALL ON FUNCTION hub_private.read_public_catalogue(text,integer) FROM PUBLIC;
GRANT USAGE ON SCHEMA hub_private TO anon;
GRANT EXECUTE ON FUNCTION hub_private.read_public_catalogue(text,integer) TO anon,authenticated;
CREATE FUNCTION public.read_public_catalogue(p_slug text DEFAULT '',p_page integer DEFAULT 0) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.read_public_catalogue(p_slug,p_page) $$;
REVOKE ALL ON FUNCTION public.read_public_catalogue(text,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.read_public_catalogue(text,integer) TO anon,authenticated;