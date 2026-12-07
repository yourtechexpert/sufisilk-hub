CREATE TABLE public.materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  unit text NOT NULL,
  reorder_level text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.materials TO authenticated;
GRANT ALL ON public.materials TO service_role;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
CREATE POLICY materials_read ON public.materials FOR SELECT TO authenticated USING (public.has_permission('inventory.view'));
CREATE TRIGGER materials_touch BEFORE UPDATE ON public.materials FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();

CREATE FUNCTION hub_private.save_material(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid; old public.materials; BEGIN
 v_id = nullif(p->>'id','')::uuid;
 IF NOT public.has_permission('inventory.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
 IF length(trim(coalesce(p->>'name',''))) NOT BETWEEN 1 AND 160
   OR coalesce(p->>'category','') NOT IN ('fragrance_oil','perfume_base','alcohol','carrier_oil','bottle','cap','sprayer','roll_on','uv_sticker','non_uv_sticker','box','seal','shipping','consumable')
   OR coalesce(p->>'unit','') NOT IN ('kg','g','l','ml','pcs','pack','box')
   OR coalesce(p->>'reorder_level','') !~ '^([0-9]{1,9}(\.[0-9]{1,3})?)?$'
   OR length(coalesce(p->>'notes','')) > 10000 THEN RAISE EXCEPTION 'Invalid material'; END IF;
 IF v_id IS NULL THEN
  INSERT INTO public.materials(name,category,unit,reorder_level,notes) VALUES (trim(p->>'name'),p->>'category',p->>'unit',coalesce(p->>'reorder_level',''),coalesce(p->>'notes','')) RETURNING id INTO v_id;
 ELSE
  SELECT * INTO old FROM public.materials WHERE id=v_id FOR UPDATE;
  IF old.id IS NULL OR old.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed; reload before saving'; END IF;
  UPDATE public.materials SET name=trim(p->>'name'),category=p->>'category',unit=p->>'unit',reorder_level=coalesce(p->>'reorder_level',''),notes=coalesce(p->>'notes',''),revision=revision+1 WHERE id=v_id;
 END IF;
 PERFORM public.hub_audit('material.saved','materials',v_id::text); RETURN v_id; END $$;
REVOKE ALL ON FUNCTION hub_private.save_material(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION hub_private.save_material(jsonb) TO authenticated;
CREATE FUNCTION public.save_material(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.save_material(p) $$;
REVOKE ALL ON FUNCTION public.save_material(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_material(jsonb) TO authenticated;

CREATE POLICY media_staff_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id='media' AND public.has_permission('content.manage'));
CREATE POLICY media_staff_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='media' AND public.has_permission('content.manage'));
CREATE POLICY media_staff_update ON storage.objects FOR UPDATE TO authenticated USING (bucket_id='media' AND public.has_permission('content.manage'));
CREATE POLICY media_staff_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id='media' AND public.has_permission('content.manage'));
CREATE POLICY private_docs_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id='private-documents' AND public.has_permission('suppliers.manage'));
CREATE POLICY private_docs_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='private-documents' AND public.has_permission('suppliers.manage'));
CREATE POLICY private_docs_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id='private-documents' AND public.has_permission('suppliers.manage'));