CREATE OR REPLACE FUNCTION hub_private.read_public_content(p_key text,p_page integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; BEGIN
IF length(p_key)>180 OR p_page NOT BETWEEN 0 AND 10000 THEN RAISE EXCEPTION 'Invalid public content query'; END IF;
SELECT coalesce(jsonb_agg(to_jsonb(r)),'[]') INTO result FROM (SELECT content_key,title,body,content_type,sort_order,revision,updated_at FROM public.cms_entries WHERE status='published' AND visible AND (publish_at IS NULL OR publish_at<=now()) AND (p_key='' OR content_key=p_key) ORDER BY sort_order,content_key,id OFFSET p_page*25 LIMIT 25) r;
RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.read_public_content(p_key text,p_page integer) RETURNS jsonb LANGUAGE sql SET search_path=public AS $$ SELECT hub_private.read_public_content(p_key,p_page) $$;
REVOKE ALL ON FUNCTION hub_private.read_public_content(text,integer),public.read_public_content(text,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION hub_private.read_public_content(text,integer),public.read_public_content(text,integer) TO anon,authenticated;
