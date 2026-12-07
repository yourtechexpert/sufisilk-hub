CREATE TABLE public.public_catalogue(id uuid PRIMARY KEY REFERENCES public.products(id),slug text NOT NULL UNIQUE,status text NOT NULL DEFAULT 'withdrawn' CHECK(status IN ('published','withdrawn')),projection jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.public_catalogue TO anon,authenticated; GRANT ALL ON public.public_catalogue TO service_role;
ALTER TABLE public.public_catalogue ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_catalogue_published ON public.public_catalogue FOR SELECT TO anon,authenticated USING(status='published');
CREATE INDEX public_catalogue_status_idx ON public.public_catalogue(status,slug,id);
DO $fix$ DECLARE def text; BEGIN SELECT pg_get_functiondef('public.hub_validate_catalogue()'::regprocedure) INTO def;def:=replace(def,$a$NEW.status NOT IN ('draft','archived')$a$,$a$NEW.status NOT IN ('draft','published','archived')$a$);EXECUTE def; END $fix$;
CREATE FUNCTION hub_private.refresh_public_stock(product uuid) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
UPDATE public.public_catalogue c SET projection=jsonb_set(c.projection,'{variations}',coalesce((SELECT jsonb_agg(jsonb_build_object('id',v.id,'sku',v.sku,'size',v.size,'active',true,'selling_price_minor',v.selling_price_minor,'available',EXISTS(SELECT 1 FROM public.finished_balances b WHERE b.variation_id=v.id AND b.quantity>b.reserved)) ORDER BY v.sku) FROM public.product_variations v WHERE v.product_id=product AND v.active AND v.pricing_approved),'[]'::jsonb)),updated_at=now() WHERE c.id=product AND c.status='published';
$$;
REVOKE ALL ON FUNCTION hub_private.refresh_public_stock(uuid) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION hub_private.publish_catalogue(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE product public.products; images jsonb; image jsonb; variants jsonb; BEGIN
IF NOT public.has_permission('catalog.publish') THEN RAISE EXCEPTION 'Not authorized'; END IF;
SELECT * INTO product FROM public.products WHERE id=(p->>'id')::uuid FOR UPDATE;
IF product.id IS NULL OR product.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed'; END IF;
IF p->>'action'='withdraw' THEN UPDATE public.public_catalogue SET status='withdrawn',updated_at=now() WHERE id=product.id;UPDATE public.products SET status='draft',revision=revision+1 WHERE id=product.id;
ELSIF p->>'action'='publish' AND product.status IN ('draft','published') THEN
images:=p->'images';IF jsonb_typeof(images) IS DISTINCT FROM 'array' OR jsonb_array_length(images) NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'Real public image URLs required'; END IF;
FOR image IN SELECT value FROM jsonb_array_elements(images) LOOP IF jsonb_typeof(image)<>'string' OR image#>>'{}' !~ '^https://[^[:space:]]+$' OR length(image#>>'{}')>2000 THEN RAISE EXCEPTION 'Public HTTPS image URL required'; END IF; END LOOP;
PERFORM id FROM public.product_variations WHERE product_id=product.id ORDER BY id FOR SHARE;
SELECT jsonb_agg(jsonb_build_object('id',v.id,'sku',v.sku,'size',v.size,'active',true,'selling_price_minor',v.selling_price_minor,'available',EXISTS(SELECT 1 FROM public.finished_balances b WHERE b.variation_id=v.id AND b.quantity>b.reserved)) ORDER BY v.sku) INTO variants FROM public.product_variations v WHERE v.product_id=product.id AND v.active AND v.pricing_approved;
IF variants IS NULL THEN RAISE EXCEPTION 'Approved variations required'; END IF;
INSERT INTO public.public_catalogue(id,slug,status,projection) VALUES(product.id,product.slug,'published',jsonb_build_object('id',product.id,'slug',product.slug,'name',product.name,'description',product.description,'images',images,'variations',variants)) ON CONFLICT(id) DO UPDATE SET slug=EXCLUDED.slug,status='published',projection=EXCLUDED.projection,updated_at=now();
UPDATE public.products SET status='published',revision=revision+1 WHERE id=product.id;
ELSE RAISE EXCEPTION 'Invalid publication action'; END IF;
PERFORM public.hub_audit('catalogue.'||(p->>'action'),'products',product.id::text);RETURN product.id;END $$;
REVOKE ALL ON FUNCTION hub_private.publish_catalogue(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.publish_catalogue(jsonb) TO authenticated;
CREATE FUNCTION public.publish_catalogue(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.publish_catalogue(p) $$;
REVOKE ALL ON FUNCTION public.publish_catalogue(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.publish_catalogue(jsonb) TO authenticated;
CREATE FUNCTION hub_private.public_stock_event() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE product uuid;BEGIN
IF TG_TABLE_NAME='finished_balances' THEN SELECT product_id INTO product FROM public.product_variations WHERE id=NEW.variation_id; PERFORM hub_private.refresh_public_stock(product);
ELSE
IF OLD.active OR OLD.pricing_approved THEN UPDATE public.public_catalogue SET status='withdrawn',updated_at=now() WHERE id=OLD.product_id AND status='published'; IF FOUND THEN UPDATE public.products SET status='draft',revision=revision+1 WHERE id=OLD.product_id; END IF; END IF;
END IF;RETURN NEW;END $$;
REVOKE ALL ON FUNCTION hub_private.public_stock_event() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER finished_public_stock AFTER INSERT OR UPDATE ON public.finished_balances FOR EACH ROW EXECUTE FUNCTION hub_private.public_stock_event();
CREATE TRIGGER variation_withdraw_public AFTER UPDATE ON public.product_variations FOR EACH ROW EXECUTE FUNCTION hub_private.public_stock_event();