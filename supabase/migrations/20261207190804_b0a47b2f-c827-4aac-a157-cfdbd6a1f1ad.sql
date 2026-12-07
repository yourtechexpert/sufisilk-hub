CREATE FUNCTION public.hub_approved_work_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF TG_OP='UPDATE' AND OLD.status='approved' AND NEW.status='approved' AND (OLD.details IS DISTINCT FROM NEW.details OR OLD.name IS DISTINCT FROM NEW.name) THEN RAISE EXCEPTION 'Return the approved version to draft before changes'; END IF;
IF NEW.kind='artwork' AND NEW.status='approved' AND NOT public.has_permission('catalog.publish') THEN RAISE EXCEPTION 'Artwork approval requires publication permission'; END IF;
RETURN NEW; END $$;
CREATE TRIGGER work_approved_guard BEFORE INSERT OR UPDATE ON public.work_records FOR EACH ROW EXECUTE FUNCTION public.hub_approved_work_guard();
CREATE UNIQUE INDEX work_supplier_sku_unique ON public.work_records((details->>'supplier_id'),(details->>'supplier_sku')) WHERE kind='supplier_item' AND status<>'archived';
CREATE UNIQUE INDEX work_channel_sku_unique ON public.work_records((details->>'channel'),(details->>'external_sku')) WHERE kind='channel_mapping' AND status<>'archived';
CREATE INDEX work_records_updated_idx ON public.work_records(kind,updated_at DESC,id);
CREATE INDEX finished_balances_created_idx ON public.finished_balances(created_at DESC,id);
CREATE INDEX finished_movements_created_idx ON public.finished_movements(created_at DESC,id);