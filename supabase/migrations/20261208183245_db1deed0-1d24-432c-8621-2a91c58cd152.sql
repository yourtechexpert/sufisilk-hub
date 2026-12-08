CREATE TABLE public.variation_channel_prices(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 variation_id uuid NOT NULL REFERENCES public.product_variations(id),
 channel text NOT NULL CHECK (channel IN ('retail','wholesale','amazon','flipkart','myntra')),
 price_minor bigint NOT NULL CHECK (price_minor > 0 AND price_minor <= 100000000000),
 min_quantity integer NOT NULL DEFAULT 1 CHECK (min_quantity BETWEEN 1 AND 100000),
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved')),
 notes text NOT NULL DEFAULT '' CHECK (length(notes) <= 500),
 revision integer NOT NULL DEFAULT 1,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (variation_id, channel, min_quantity)
);
GRANT SELECT ON public.variation_channel_prices TO authenticated;
GRANT ALL ON public.variation_channel_prices TO service_role;
ALTER TABLE public.variation_channel_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Catalogue viewers read channel prices" ON public.variation_channel_prices FOR SELECT TO authenticated USING (public.is_active_staff() AND public.has_permission('catalog.view'));
CREATE TRIGGER variation_channel_prices_touch BEFORE UPDATE ON public.variation_channel_prices FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();

CREATE OR REPLACE FUNCTION hub_private.channel_price_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_id uuid := nullif(p->>'id','')::uuid; old public.variation_channel_prices; act text := p->>'action';
BEGIN
 IF NOT public.is_active_staff() OR NOT public.has_permission(CASE WHEN act='approve' THEN 'catalog.publish' ELSE 'catalog.edit' END) THEN RAISE EXCEPTION 'Not authorized'; END IF;
 IF v_id IS NOT NULL THEN
  SELECT * INTO old FROM public.variation_channel_prices WHERE id=v_id FOR UPDATE;
  IF old.id IS NULL OR old.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed'; END IF;
 END IF;
 IF act='save' THEN
  IF v_id IS NULL THEN
   INSERT INTO public.variation_channel_prices(variation_id,channel,price_minor,min_quantity,notes)
   VALUES((p->>'variation_id')::uuid,p->>'channel',(p->>'price_minor')::bigint,coalesce((p->>'min_quantity')::integer,1),coalesce(p->>'notes','')) RETURNING id INTO v_id;
  ELSE
   UPDATE public.variation_channel_prices SET price_minor=(p->>'price_minor')::bigint,min_quantity=coalesce((p->>'min_quantity')::integer,1),notes=coalesce(p->>'notes',''),status='draft',revision=revision+1 WHERE id=v_id;
  END IF;
 ELSIF act='approve' AND v_id IS NOT NULL THEN
  IF old.status='approved' THEN RAISE EXCEPTION 'Already approved'; END IF;
  UPDATE public.variation_channel_prices SET status='approved',revision=revision+1 WHERE id=v_id;
 ELSE RAISE EXCEPTION 'Invalid channel price action'; END IF;
 PERFORM public.hub_audit('channel_price.'||act,'variation_channel_prices',v_id::text,jsonb_build_object('channel',coalesce(p->>'channel',old.channel)));
 RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.channel_price_action(jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION hub_private.channel_price_action(jsonb) TO authenticated;
CREATE OR REPLACE FUNCTION public.channel_price_action(p jsonb) RETURNS uuid LANGUAGE sql SET search_path TO 'public' AS $$ SELECT hub_private.channel_price_action(p) $$;
REVOKE ALL ON FUNCTION public.channel_price_action(jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.channel_price_action(jsonb) TO authenticated;