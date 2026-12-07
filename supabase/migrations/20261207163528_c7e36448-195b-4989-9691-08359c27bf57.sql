CREATE TABLE public.business_notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),title text NOT NULL,entity text NOT NULL,entity_id uuid NOT NULL,audience_permission text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.business_notifications TO authenticated; GRANT ALL ON public.business_notifications TO service_role;
ALTER TABLE public.business_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY notices_read ON public.business_notifications FOR SELECT TO authenticated USING(public.has_permission(audience_permission));
CREATE INDEX notices_created_idx ON public.business_notifications(created_at,id);
CREATE TABLE public.notification_reads(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),notification_id uuid NOT NULL REFERENCES public.business_notifications(id),user_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(notification_id,user_id));
GRANT SELECT ON public.notification_reads TO authenticated; GRANT ALL ON public.notification_reads TO service_role;
ALTER TABLE public.notification_reads ENABLE ROW LEVEL SECURITY;
CREATE POLICY notice_reads_own ON public.notification_reads FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE INDEX reads_user_idx ON public.notification_reads(user_id);
CREATE FUNCTION hub_private.business_event() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF TG_TABLE_NAME='purchase_orders' AND TG_OP='INSERT' THEN INSERT INTO public.business_notifications(title,entity,entity_id,audience_permission) VALUES('Purchase order requires approval','purchase_orders',NEW.id,'suppliers.manage');
ELSIF TG_TABLE_NAME='orders' AND TG_OP='INSERT' THEN INSERT INTO public.business_notifications(title,entity,entity_id,audience_permission) VALUES('Manual order requires confirmation','orders',NEW.id,'orders.manage');
ELSIF TG_TABLE_NAME='production_batches' AND NEW.status='quality' AND OLD.status<>'quality' THEN INSERT INTO public.business_notifications(title,entity,entity_id,audience_permission) VALUES('Production batch requires quality review','production_batches',NEW.id,'manufacturing.manage'); END IF; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION hub_private.business_event() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER purchase_notice AFTER INSERT ON public.purchase_orders FOR EACH ROW EXECUTE FUNCTION hub_private.business_event();
CREATE TRIGGER order_notice AFTER INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION hub_private.business_event();
CREATE TRIGGER quality_notice AFTER UPDATE ON public.production_batches FOR EACH ROW EXECUTE FUNCTION hub_private.business_event();
CREATE FUNCTION hub_private.mark_notification_read(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT EXISTS(SELECT 1 FROM public.business_notifications WHERE id=p_id AND public.has_permission(audience_permission)) THEN RAISE EXCEPTION 'Not authorized'; END IF;
INSERT INTO public.notification_reads(notification_id,user_id) VALUES(p_id,auth.uid()) ON CONFLICT(notification_id,user_id) DO NOTHING; END $$;
REVOKE ALL ON FUNCTION hub_private.mark_notification_read(uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.mark_notification_read(uuid) TO authenticated;
CREATE FUNCTION public.mark_notification_read(p_id uuid) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.mark_notification_read(p_id) $$;
REVOKE ALL ON FUNCTION public.mark_notification_read(uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.mark_notification_read(uuid) TO authenticated;
CREATE FUNCTION hub_private.business_summary() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.has_permission('dashboard.view') THEN RAISE EXCEPTION 'Not authorized'; END IF;
RETURN jsonb_build_object(
'products',CASE WHEN public.has_permission('catalog.view') THEN (SELECT count(*) FROM public.products) END,
'orders',CASE WHEN public.has_permission('orders.view') THEN (SELECT count(*) FROM public.orders WHERE status<>'cancelled') END,
'payments_minor',CASE WHEN public.has_permission('finance.view') THEN (SELECT coalesce(sum(paid_minor),0)::text FROM public.orders) END,
'expenses_minor',CASE WHEN public.has_permission('finance.view') THEN (SELECT coalesce(sum(amount_minor),0)::text FROM public.expenses WHERE active) END,
'raw_stock_positions',CASE WHEN public.has_permission('inventory.view') THEN (SELECT count(*) FROM public.stock_balances WHERE quantity>0) END,
'finished_units',CASE WHEN public.has_permission('inventory.view') THEN (SELECT coalesce(sum(quantity-reserved),0) FROM public.finished_balances) END,
'purchase_approvals',CASE WHEN public.has_permission('suppliers.manage') THEN (SELECT count(*) FROM public.purchase_orders WHERE status='draft') END,
'quality_approvals',CASE WHEN public.has_permission('manufacturing.manage') THEN (SELECT count(*) FROM public.production_batches WHERE status='quality') END,
'unread_notifications',(SELECT count(*) FROM public.business_notifications n WHERE public.has_permission(n.audience_permission) AND NOT EXISTS(SELECT 1 FROM public.notification_reads r WHERE r.notification_id=n.id AND r.user_id=auth.uid()))
); END $$;
REVOKE ALL ON FUNCTION hub_private.business_summary() FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.business_summary() TO authenticated;
CREATE FUNCTION public.business_summary() RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.business_summary() $$;
REVOKE ALL ON FUNCTION public.business_summary() FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.business_summary() TO authenticated;
DO $fix$ DECLARE def text; BEGIN
SELECT pg_get_functiondef('hub_private.order_action(jsonb)'::regprocedure) INTO def;
def:=replace(def,$a$next_status:=CASE ord.status$a$,$a$IF ord.status IN ('confirmed','picked') THEN
IF jsonb_typeof(p->'scans') IS DISTINCT FROM 'array' OR jsonb_array_length(p->'scans')<>jsonb_array_length(ord.lines) OR EXISTS(SELECT 1 FROM jsonb_array_elements(ord.lines) x WHERE coalesce(x->>'barcode','')='' OR NOT EXISTS(SELECT 1 FROM jsonb_array_elements(p->'scans') s WHERE s->>'barcode'=x->>'barcode' AND (s->>'quantity')::integer=(x->>'quantity')::integer)) THEN RAISE EXCEPTION 'Barcode scans must match every ordered unit'; END IF;
END IF;
next_status:=CASE ord.status$a$);EXECUTE def;
SELECT pg_get_functiondef('hub_private.variation_action(jsonb)'::regprocedure) INTO def;
def:=replace(def,$a$THEN UPDATE public.product_variations SET pricing_approved=true$a$,$a$THEN IF coalesce(old.barcode,'')='' THEN RAISE EXCEPTION 'Barcode required for approval'; END IF; UPDATE public.product_variations SET pricing_approved=true$a$);EXECUTE def;
SELECT pg_get_functiondef('hub_private.save_register(text,jsonb)'::regprocedure) INTO def;
def:=replace(def,$a$ELSE
IF NOT EXISTS(SELECT 1 FROM public.suppliers$a$,$a$ELSE
IF coalesce(p->>'minimum_quantity','') !~ '^[0-9]{1,9}(\.[0-9]{1,3})?$' OR (p->>'minimum_quantity')::numeric<=0 THEN RAISE EXCEPTION 'Invalid minimum quantity'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.suppliers$a$);EXECUTE def;
END $fix$;