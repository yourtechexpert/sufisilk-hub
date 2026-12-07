ALTER TABLE public.materials ADD COLUMN lot_tracking_enabled boolean NOT NULL DEFAULT false;
CREATE TABLE public.material_lots(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),material_id uuid NOT NULL REFERENCES public.materials(id),purchase_order_id uuid NOT NULL REFERENCES public.purchase_orders(id),lot_code text NOT NULL CHECK(length(trim(lot_code)) BETWEEN 1 AND 80),expiry_date date,quality_status text NOT NULL DEFAULT 'quarantine' CHECK(quality_status IN ('quarantine','approved','rejected')),quality_notes text NOT NULL DEFAULT '',revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(material_id,purchase_order_id,lot_code));
GRANT SELECT ON public.material_lots TO authenticated; GRANT ALL ON public.material_lots TO service_role;
ALTER TABLE public.material_lots ENABLE ROW LEVEL SECURITY;
CREATE POLICY material_lots_read ON public.material_lots FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX material_lots_po_idx ON public.material_lots(purchase_order_id);
CREATE TABLE public.lot_balances(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),lot_id uuid NOT NULL REFERENCES public.material_lots(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),quantity numeric(15,3) NOT NULL DEFAULT 0 CHECK(quantity>=0),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(lot_id,warehouse_id));
GRANT SELECT ON public.lot_balances TO authenticated; GRANT ALL ON public.lot_balances TO service_role;
ALTER TABLE public.lot_balances ENABLE ROW LEVEL SECURITY;
CREATE POLICY lot_balances_read ON public.lot_balances FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX lot_balances_warehouse_idx ON public.lot_balances(warehouse_id);
CREATE TABLE public.lot_movements(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),movement_id uuid NOT NULL REFERENCES public.stock_movements(id),lot_id uuid NOT NULL REFERENCES public.material_lots(id),quantity numeric(15,3) NOT NULL CHECK(quantity<>0),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(movement_id,lot_id));
GRANT SELECT ON public.lot_movements TO authenticated; GRANT ALL ON public.lot_movements TO service_role;
ALTER TABLE public.lot_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY lot_movements_read ON public.lot_movements FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX lot_movements_lot_idx ON public.lot_movements(lot_id);
CREATE TABLE public.stock_counts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),material_id uuid NOT NULL REFERENCES public.materials(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),lot_id uuid REFERENCES public.material_lots(id),snapshot_quantity numeric(15,3) NOT NULL,snapshot_total numeric(15,3) NOT NULL,snapshot_updated_at timestamptz,counted_quantity numeric(15,3) NOT NULL CHECK(counted_quantity>=0),reason text NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500),status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','posted','cancelled')),revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.stock_counts TO authenticated; GRANT ALL ON public.stock_counts TO service_role;
ALTER TABLE public.stock_counts ENABLE ROW LEVEL SECURITY;
CREATE POLICY stock_counts_read ON public.stock_counts FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX stock_counts_material_idx ON public.stock_counts(material_id); CREATE INDEX stock_counts_warehouse_idx ON public.stock_counts(warehouse_id); CREATE INDEX stock_counts_lot_idx ON public.stock_counts(lot_id);
DO $$ DECLARE def text; BEGIN SELECT pg_get_functiondef('hub_private.move_stock(uuid,uuid,numeric,uuid,text,uuid)'::regprocedure) INTO def; def:=replace(def,'FUNCTION hub_private.move_stock(','FUNCTION hub_private.move_stock_base('); EXECUTE def; END $$;
REVOKE ALL ON FUNCTION hub_private.move_stock_base(uuid,uuid,numeric,uuid,text,uuid) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION hub_private.move_stock_traced(m uuid,w uuid,q numeric,op uuid,why text,src uuid,metadata jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE tracking boolean; movement uuid; lot uuid; row record; remaining numeric; take numeric; expiry date; BEGIN
SELECT lot_tracking_enabled INTO tracking FROM public.materials WHERE id=m FOR UPDATE;
PERFORM hub_private.move_stock_base(m,w,q,op,why,src);
IF NOT coalesce(tracking,false) THEN RETURN; END IF;
SELECT id INTO movement FROM public.stock_movements WHERE operation_key=op AND material_id=m AND warehouse_id=w AND quantity=q ORDER BY created_at DESC,id DESC LIMIT 1;
IF q>0 THEN
IF why='Purchase receipt' THEN
IF length(trim(coalesce(metadata->>'lot_code',''))) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'Supplier lot code required'; END IF; expiry:=nullif(metadata->>'expiry_date','')::date;
INSERT INTO public.material_lots(material_id,purchase_order_id,lot_code,expiry_date) VALUES(m,src,trim(metadata->>'lot_code'),expiry) ON CONFLICT(material_id,purchase_order_id,lot_code) DO NOTHING;
SELECT id INTO lot FROM public.material_lots WHERE material_id=m AND purchase_order_id=src AND lot_code=trim(metadata->>'lot_code') AND expiry_date IS NOT DISTINCT FROM expiry FOR UPDATE;
IF lot IS NULL THEN RAISE EXCEPTION 'Lot expiry changed'; END IF;
INSERT INTO public.lot_balances(lot_id,warehouse_id,quantity) VALUES(lot,w,q) ON CONFLICT(lot_id,warehouse_id) DO UPDATE SET quantity=public.lot_balances.quantity+EXCLUDED.quantity,updated_at=now();
INSERT INTO public.lot_movements(movement_id,lot_id,quantity) VALUES(movement,lot,q);
ELSIF metadata->>'lot_id' IS NOT NULL THEN
lot:=(metadata->>'lot_id')::uuid; IF NOT EXISTS(SELECT 1 FROM public.material_lots WHERE id=lot AND material_id=m) THEN RAISE EXCEPTION 'Invalid lot'; END IF;
INSERT INTO public.lot_balances(lot_id,warehouse_id,quantity) VALUES(lot,w,q) ON CONFLICT(lot_id,warehouse_id) DO UPDATE SET quantity=public.lot_balances.quantity+EXCLUDED.quantity,updated_at=now(); INSERT INTO public.lot_movements(movement_id,lot_id,quantity) VALUES(movement,lot,q);
ELSE
remaining:=q;
FOR row IN SELECT lm.lot_id,-lm.quantity AS quantity FROM public.lot_movements lm JOIN public.stock_movements sm ON sm.id=lm.movement_id WHERE sm.operation_key=op AND sm.material_id=m AND sm.quantity<0 LOOP
INSERT INTO public.lot_balances(lot_id,warehouse_id,quantity) VALUES(row.lot_id,w,row.quantity) ON CONFLICT(lot_id,warehouse_id) DO UPDATE SET quantity=public.lot_balances.quantity+EXCLUDED.quantity,updated_at=now(); INSERT INTO public.lot_movements(movement_id,lot_id,quantity) VALUES(movement,row.lot_id,row.quantity);remaining:=remaining-row.quantity;
END LOOP; IF remaining<>0 THEN RAISE EXCEPTION 'Tracked stock additions require a lot'; END IF;
END IF;
ELSE
remaining:=-q;
FOR row IN SELECT lb.id,lb.lot_id,lb.quantity FROM public.lot_balances lb JOIN public.material_lots ml ON ml.id=lb.lot_id WHERE ml.material_id=m AND lb.warehouse_id=w AND lb.quantity>0 AND (metadata->>'lot_id' IS NULL OR ml.id=(metadata->>'lot_id')::uuid) AND (why<>'Production consumption' OR (ml.quality_status='approved' AND (ml.expiry_date IS NULL OR ml.expiry_date>=(now() AT TIME ZONE 'Asia/Kolkata')::date))) AND (why<>'Purchase return' OR ml.purchase_order_id=src) ORDER BY ml.expiry_date NULLS LAST,ml.created_at,ml.id FOR UPDATE OF lb LOOP
 take:=least(remaining,row.quantity); UPDATE public.lot_balances SET quantity=quantity-take,updated_at=now() WHERE id=row.id; INSERT INTO public.lot_movements(movement_id,lot_id,quantity) VALUES(movement,row.lot_id,-take); remaining:=remaining-take; EXIT WHEN remaining=0;
END LOOP; IF remaining<>0 THEN RAISE EXCEPTION 'Insufficient eligible lot stock'; END IF;
END IF;
END $$;
REVOKE ALL ON FUNCTION hub_private.move_stock_traced(uuid,uuid,numeric,uuid,text,uuid,jsonb) FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION hub_private.move_stock(m uuid,w uuid,q numeric,op uuid,why text,src uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN PERFORM hub_private.move_stock_traced(m,w,q,op,why,src,'{}'); END $$;
DO $$ DECLARE def text; BEGIN SELECT pg_get_functiondef('hub_private.purchase_action(jsonb)'::regprocedure) INTO def; IF position('hub_private.move_stock(m,po.warehouse_id,qty,op,''Purchase receipt'',po.id)' in def)=0 THEN RAISE EXCEPTION 'Receipt hook missing'; END IF;def:=replace(def,'hub_private.move_stock(m,po.warehouse_id,qty,op,''Purchase receipt'',po.id)','hub_private.move_stock_traced(m,po.warehouse_id,qty,op,''Purchase receipt'',po.id,p)');EXECUTE def;END $$;
DO $$ DECLARE def text; BEGIN SELECT pg_get_functiondef('hub_private.stock_action(jsonb)'::regprocedure) INTO def;def:=replace(def,'ELSE PERFORM hub_private.move_stock(m,w,q,op,p->>''reason'',NULL)','ELSE PERFORM hub_private.move_stock_traced(m,w,q,op,p->>''reason'',NULL,p)');EXECUTE def;END $$;
CREATE FUNCTION hub_private.inventory_trace_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE action text:=p->>'action'; v_id uuid; m public.materials; lot public.material_lots; countrow public.stock_counts; balance public.stock_balances; lot_qty numeric; counted numeric; op uuid; prev public.operation_receipts; delta numeric;
BEGIN
IF NOT public.has_permission(CASE WHEN action IN ('count','post','cancel') THEN 'inventory.adjust' ELSE 'inventory.manage' END) THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF action='enable' THEN
SELECT * INTO m FROM public.materials WHERE id=(p->>'material_id')::uuid AND active FOR UPDATE; IF m.id IS NULL THEN RAISE EXCEPTION 'Invalid material'; END IF;
IF EXISTS(SELECT 1 FROM public.stock_balances WHERE material_id=m.id AND quantity<>0) THEN RAISE EXCEPTION 'Zero stock required before lot tracking'; END IF;
UPDATE public.materials SET lot_tracking_enabled=true,revision=revision+1,updated_at=now() WHERE id=m.id;v_id:=m.id;
ELSIF action IN ('approve','reject') THEN
SELECT * INTO lot FROM public.material_lots WHERE id=(p->>'id')::uuid FOR UPDATE;
IF lot.id IS NULL OR lot.revision IS DISTINCT FROM (p->>'revision')::int OR length(trim(coalesce(p->>'notes',''))) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Lot changed or quality notes missing'; END IF;
UPDATE public.material_lots SET quality_status=CASE WHEN action='approve' THEN 'approved' ELSE 'rejected' END,quality_notes=p->>'notes',revision=revision+1,updated_at=now() WHERE id=lot.id;v_id:=lot.id;
ELSE
op:=(p->>'operation_key')::uuid;IF op IS NULL THEN RAISE EXCEPTION 'Retry key required'; END IF;PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0));SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;
IF prev.id IS NOT NULL THEN IF prev.actor_id IS DISTINCT FROM auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Retry payload changed'; END IF;RETURN (prev.result->>'id')::uuid;END IF;
IF action='count' THEN
SELECT * INTO m FROM public.materials WHERE id=(p->>'material_id')::uuid AND active FOR UPDATE;IF m.id IS NULL OR NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=(p->>'warehouse_id')::uuid AND active) THEN RAISE EXCEPTION 'Invalid count references';END IF;
SELECT * INTO balance FROM public.stock_balances WHERE material_id=m.id AND warehouse_id=(p->>'warehouse_id')::uuid FOR UPDATE;
counted:=(p->>'counted_quantity')::numeric;IF counted IS NULL OR counted<0 OR counted>999999999 OR counted<>round(counted,3) OR length(trim(coalesce(p->>'reason',''))) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Invalid count';END IF;
IF m.lot_tracking_enabled THEN
SELECT * INTO lot FROM public.material_lots WHERE id=nullif(p->>'lot_id','')::uuid AND material_id=m.id;IF lot.id IS NULL THEN RAISE EXCEPTION 'Count one tracked lot at a time';END IF;
SELECT quantity INTO lot_qty FROM public.lot_balances WHERE lot_id=lot.id AND warehouse_id=(p->>'warehouse_id')::uuid;lot_qty:=coalesce(lot_qty,0);
ELSE IF nullif(p->>'lot_id','') IS NOT NULL THEN RAISE EXCEPTION 'Untracked material has no lot'; END IF;lot_qty:=coalesce(balance.quantity,0);END IF;
INSERT INTO public.stock_counts(material_id,warehouse_id,lot_id,snapshot_quantity,snapshot_total,snapshot_updated_at,counted_quantity,reason) VALUES(m.id,(p->>'warehouse_id')::uuid,lot.id,lot_qty,coalesce(balance.quantity,0),balance.updated_at,counted,p->>'reason') RETURNING id INTO v_id;
ELSIF action IN ('post','cancel') THEN
SELECT * INTO countrow FROM public.stock_counts WHERE id=(p->>'id')::uuid FOR UPDATE;IF countrow.id IS NULL OR countrow.status<>'draft' OR countrow.revision IS DISTINCT FROM (p->>'revision')::int THEN RAISE EXCEPTION 'Count changed';END IF;
IF action='post' THEN
PERFORM id FROM public.materials WHERE id=countrow.material_id FOR UPDATE;
SELECT * INTO balance FROM public.stock_balances WHERE material_id=countrow.material_id AND warehouse_id=countrow.warehouse_id FOR UPDATE;
IF coalesce(balance.quantity,0)<>countrow.snapshot_total OR balance.updated_at IS DISTINCT FROM countrow.snapshot_updated_at THEN RAISE EXCEPTION 'Stock changed since count; recount';END IF;
delta:=countrow.counted_quantity-countrow.snapshot_quantity;
IF delta<>0 THEN PERFORM hub_private.move_stock_traced(countrow.material_id,countrow.warehouse_id,delta,op,'Physical stock count',countrow.id,CASE WHEN countrow.lot_id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('lot_id',countrow.lot_id) END); END IF;
END IF;
UPDATE public.stock_counts SET status=CASE WHEN action='post' THEN 'posted' ELSE 'cancelled' END,revision=revision+1,updated_at=now() WHERE id=countrow.id;v_id:=countrow.id;
ELSE RAISE EXCEPTION 'Invalid trace action';END IF;
INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',v_id));
END IF;
PERFORM public.hub_audit('inventory.trace.'||action,CASE WHEN action IN ('count','post','cancel') THEN 'stock_counts' WHEN action='enable' THEN 'materials' ELSE 'material_lots' END,v_id::text);RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.inventory_trace_action(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION hub_private.inventory_trace_action(jsonb) TO authenticated;
CREATE FUNCTION public.inventory_trace_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.inventory_trace_action(p) $$;
REVOKE ALL ON FUNCTION public.inventory_trace_action(jsonb) FROM PUBLIC,anon;GRANT EXECUTE ON FUNCTION public.inventory_trace_action(jsonb) TO authenticated;