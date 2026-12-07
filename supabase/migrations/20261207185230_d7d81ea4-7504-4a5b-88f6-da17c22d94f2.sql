CREATE FUNCTION public.hub_validate_work() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ DECLARE required text[]; key text; d jsonb:=NEW.details; BEGIN
required:=CASE NEW.kind WHEN 'support' THEN ARRAY['priority','category','description'] WHEN 'artwork' THEN ARRAY['category','width_mm','height_mm','cost_minor'] WHEN 'supplier_item' THEN ARRAY['supplier_id','material_id','supplier_sku','minimum_quantity','lead_days','price_minor'] WHEN 'purchase_request' THEN ARRAY['material_id','warehouse_id','quantity','required_date','reason'] WHEN 'channel_mapping' THEN ARRAY['channel','variation_id','external_sku','price_minor'] WHEN 'email_template' THEN ARRAY['purpose','subject','body'] END;
FOREACH key IN ARRAY required LOOP IF nullif(trim(d->>key),'') IS NULL THEN RAISE EXCEPTION 'Missing required field: %',key; END IF; END LOOP;
IF NEW.kind='supplier_item' THEN IF (d->>'minimum_quantity')::numeric>999999999 OR (d->>'minimum_quantity')::numeric<>round((d->>'minimum_quantity')::numeric,3) THEN RAISE EXCEPTION 'Invalid minimum quantity'; END IF;
ELSIF NEW.kind='purchase_request' THEN IF (d->>'quantity')::numeric>999999999 OR (d->>'quantity')::numeric<>round((d->>'quantity')::numeric,3) THEN RAISE EXCEPTION 'Invalid quantity'; END IF; END IF;
RETURN NEW; END $$;
CREATE TRIGGER work_validate BEFORE INSERT OR UPDATE ON public.work_records FOR EACH ROW EXECUTE FUNCTION public.hub_validate_work();
CREATE FUNCTION hub_private.dashboard_activity(p_from date,p_to date) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE lo timestamptz; hi timestamptz; result jsonb; BEGIN
IF NOT public.has_permission('dashboard.view') THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF p_from IS NULL OR p_to IS NULL OR p_to<p_from OR p_to-p_from>366 THEN RAISE EXCEPTION 'Invalid date range'; END IF;
lo:=p_from::timestamp AT TIME ZONE 'Asia/Kolkata'; hi:=(p_to+1)::timestamp AT TIME ZONE 'Asia/Kolkata';
result:=jsonb_build_object(
'orders',CASE WHEN public.has_permission('orders.view') THEN (SELECT count(*) FROM public.orders WHERE created_at>=lo AND created_at<hi AND status<>'cancelled') END,
'order_value_minor',CASE WHEN public.has_permission('orders.view') THEN (SELECT coalesce(sum(total_minor),0)::text FROM public.orders WHERE created_at>=lo AND created_at<hi AND status<>'cancelled') END,
'customers',CASE WHEN public.has_permission('customers.view') THEN (SELECT count(*) FROM public.customers WHERE active AND created_at>=lo AND created_at<hi) END,
'receipts_minor',CASE WHEN public.has_permission('finance.view') THEN (SELECT coalesce(sum(amount_minor),0)::text FROM public.payment_records WHERE kind='receipt' AND created_at>=lo AND created_at<hi) END,
'refunds_minor',CASE WHEN public.has_permission('finance.view') THEN (SELECT coalesce(sum(amount_minor),0)::text FROM public.payment_records WHERE kind='refund' AND created_at>=lo AND created_at<hi) END,
'expenses_minor',CASE WHEN public.has_permission('finance.view') THEN (SELECT coalesce(sum(amount_minor),0)::text FROM public.expenses WHERE active AND expense_date BETWEEN p_from AND p_to) END,
'purchase_approvals',CASE WHEN public.has_permission('suppliers.manage') THEN (SELECT count(*) FROM public.purchase_orders WHERE status='draft') END,
'quality_approvals',CASE WHEN public.has_permission('manufacturing.manage') THEN (SELECT count(*) FROM public.production_batches WHERE status='quality') END,
'pending_shipments',CASE WHEN public.has_permission('orders.view') THEN (SELECT count(*) FROM public.orders WHERE status IN ('confirmed','picking','packing','packed')) END,
'production_in_progress',CASE WHEN public.has_permission('manufacturing.manage') THEN (SELECT count(*) FROM public.production_batches WHERE status NOT IN ('approved','rejected')) END,
'finished_available',CASE WHEN public.has_permission('inventory.view') THEN (SELECT coalesce(sum(quantity-reserved),0) FROM public.finished_balances) END,
'low_stock',CASE WHEN public.has_permission('inventory.view') THEN (SELECT count(*) FROM public.materials m WHERE active AND reorder_level IS NOT NULL AND reorder_level>0 AND coalesce((SELECT sum(b.quantity) FROM public.stock_balances b WHERE b.material_id=m.id),0)<m.reorder_level) END,
'expiring_lots',CASE WHEN public.has_permission('inventory.view') THEN (SELECT count(*) FROM public.material_lots l WHERE quality_status='approved' AND expiry_date BETWEEN (now() AT TIME ZONE 'Asia/Kolkata')::date AND (now() AT TIME ZONE 'Asia/Kolkata')::date+30 AND EXISTS(SELECT 1 FROM public.lot_balances b WHERE b.lot_id=l.id AND b.quantity>0)) END,
'raw_value_minor',CASE WHEN public.has_permission('finance.view') OR public.has_permission('manufacturing.costs.view') THEN (SELECT CASE WHEN bool_and(cost_known) THEN coalesce(sum(value_minor),0)::text ELSE NULL END FROM public.material_valuations) END,
'raw_value_incomplete',CASE WHEN public.has_permission('finance.view') OR public.has_permission('manufacturing.costs.view') THEN EXISTS(SELECT 1 FROM public.material_valuations WHERE NOT cost_known) END,
'channels',CASE WHEN public.has_permission('orders.view') THEN coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM (SELECT channel,count(*)::integer AS orders,sum(total_minor)::text AS value_minor FROM public.orders WHERE created_at>=lo AND created_at<hi AND status<>'cancelled' GROUP BY channel ORDER BY channel) t),'[]'::jsonb) END,
'recent_orders',CASE WHEN public.has_permission('orders.view') THEN coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM (SELECT id,number::text AS number,status,channel,total_minor::text AS total_minor,created_at FROM public.orders WHERE created_at>=lo AND created_at<hi ORDER BY created_at DESC,id LIMIT 8) t),'[]'::jsonb) END);
RETURN result;
END $$;
REVOKE ALL ON FUNCTION hub_private.dashboard_activity(date,date) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.dashboard_activity(date,date) TO authenticated;
CREATE FUNCTION public.dashboard_activity(p_from date,p_to date) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.dashboard_activity(p_from,p_to) $$;
REVOKE ALL ON FUNCTION public.dashboard_activity(date,date) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.dashboard_activity(date,date) TO authenticated;
CREATE INDEX orders_dashboard_created_idx ON public.orders(created_at,channel,id); CREATE INDEX payment_records_dashboard_created_idx ON public.payment_records(created_at,kind);