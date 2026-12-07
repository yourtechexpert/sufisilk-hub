REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
CREATE TABLE public.customers(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 160),email text NOT NULL DEFAULT '',phone text NOT NULL DEFAULT '',address text NOT NULL DEFAULT '',gstin text NOT NULL DEFAULT '',notes text NOT NULL DEFAULT '',active boolean NOT NULL DEFAULT true,revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.customers TO authenticated; GRANT ALL ON public.customers TO service_role;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY customers_read ON public.customers FOR SELECT TO authenticated USING(public.has_permission('customers.view'));
CREATE TABLE public.warehouses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 160),code text NOT NULL UNIQUE CHECK(code ~ '^[A-Z0-9_-]{1,30}$'),address text NOT NULL DEFAULT '',notes text NOT NULL DEFAULT '',active boolean NOT NULL DEFAULT true,revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.warehouses TO authenticated; GRANT ALL ON public.warehouses TO service_role;
ALTER TABLE public.warehouses ENABLE ROW LEVEL SECURITY;
CREATE POLICY warehouses_read ON public.warehouses FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE TABLE public.expenses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 160),category text NOT NULL CHECK(category IN ('shipping','marketplace','manufacturing','utilities','other')),amount_minor bigint NOT NULL CHECK(amount_minor BETWEEN 0 AND 9007199254740991),expense_date date NOT NULL,reference text NOT NULL DEFAULT '',notes text NOT NULL DEFAULT '',active boolean NOT NULL DEFAULT true,revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.expenses TO authenticated; GRANT ALL ON public.expenses TO service_role;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY expenses_read ON public.expenses FOR SELECT TO authenticated USING(public.has_permission('finance.view'));
CREATE TABLE public.supplier_quotations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 160),supplier_id uuid NOT NULL REFERENCES public.suppliers(id),material_id uuid NOT NULL REFERENCES public.materials(id),supplier_fragrance_name text NOT NULL DEFAULT '',unit_price_minor bigint NOT NULL CHECK(unit_price_minor BETWEEN 0 AND 9007199254740991),minimum_quantity numeric(18,3) NOT NULL CHECK(minimum_quantity>0),valid_until date NOT NULL,notes text NOT NULL DEFAULT '',active boolean NOT NULL DEFAULT true,revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.supplier_quotations TO authenticated; GRANT ALL ON public.supplier_quotations TO service_role;
ALTER TABLE public.supplier_quotations ENABLE ROW LEVEL SECURITY;
CREATE POLICY quotations_read ON public.supplier_quotations FOR SELECT TO authenticated USING(public.has_permission('suppliers.view'));
CREATE INDEX customers_name_idx ON public.customers(name,id); CREATE INDEX warehouses_name_idx ON public.warehouses(name,id); CREATE INDEX expenses_date_idx ON public.expenses(expense_date,id); CREATE INDEX quotations_supplier_idx ON public.supplier_quotations(supplier_id); CREATE INDEX quotations_material_idx ON public.supplier_quotations(material_id);
CREATE TABLE public.purchase_orders(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),number bigint GENERATED ALWAYS AS IDENTITY UNIQUE,supplier_id uuid NOT NULL REFERENCES public.suppliers(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','approved','partial','received','cancelled')),lines jsonb NOT NULL,notes text NOT NULL DEFAULT '',revision integer NOT NULL DEFAULT 1,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.purchase_orders TO authenticated; GRANT ALL ON public.purchase_orders TO service_role;
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY purchase_orders_read ON public.purchase_orders FOR SELECT TO authenticated USING(public.has_permission('suppliers.view'));
CREATE INDEX purchases_supplier_idx ON public.purchase_orders(supplier_id); CREATE INDEX purchases_warehouse_idx ON public.purchase_orders(warehouse_id); CREATE INDEX purchases_created_idx ON public.purchase_orders(created_at,id);
CREATE TABLE public.stock_balances(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),material_id uuid NOT NULL REFERENCES public.materials(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),quantity numeric(18,3) NOT NULL DEFAULT 0 CHECK(quantity>=0),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(material_id,warehouse_id));
GRANT SELECT ON public.stock_balances TO authenticated; GRANT ALL ON public.stock_balances TO service_role;
ALTER TABLE public.stock_balances ENABLE ROW LEVEL SECURITY;
CREATE POLICY balances_read ON public.stock_balances FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX balances_warehouse_idx ON public.stock_balances(warehouse_id);
CREATE TABLE public.stock_movements(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),operation_key uuid NOT NULL,material_id uuid NOT NULL REFERENCES public.materials(id),warehouse_id uuid NOT NULL REFERENCES public.warehouses(id),quantity numeric(18,3) NOT NULL CHECK(quantity<>0),reason text NOT NULL,source_id uuid,actor_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.stock_movements TO authenticated; GRANT ALL ON public.stock_movements TO service_role;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY movements_read ON public.stock_movements FOR SELECT TO authenticated USING(public.has_permission('inventory.view'));
CREATE INDEX movements_material_idx ON public.stock_movements(material_id); CREATE INDEX movements_warehouse_idx ON public.stock_movements(warehouse_id); CREATE INDEX movements_operation_idx ON public.stock_movements(operation_key); CREATE INDEX movements_created_idx ON public.stock_movements(created_at,id);
CREATE TABLE public.operation_receipts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),operation_key uuid NOT NULL UNIQUE,actor_id uuid NOT NULL,payload jsonb NOT NULL,result jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.operation_receipts TO service_role;
ALTER TABLE public.operation_receipts ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION hub_private.save_register(k text,p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid:=nullif(p->>'id','')::uuid; old_revision integer; perm text;
BEGIN
perm:=CASE k WHEN 'customers' THEN 'customers.manage' WHEN 'warehouses' THEN 'inventory.manage' WHEN 'expenses' THEN 'finance.manage' WHEN 'supplier_quotations' THEN 'suppliers.manage' END;
IF perm IS NULL OR NOT public.has_permission(perm) THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF length(trim(coalesce(p->>'name',''))) NOT BETWEEN 1 AND 160 OR length(coalesce(p->>'notes',''))>10000 THEN RAISE EXCEPTION 'Invalid record'; END IF;
IF v_id IS NOT NULL THEN EXECUTE format('select revision from public.%I where id=$1 for update',k) INTO old_revision USING v_id; IF old_revision IS NULL OR old_revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed; reload'; END IF; END IF;
IF k='customers' THEN
IF length(coalesce(p->>'email',''))>254 OR length(coalesce(p->>'phone',''))>40 OR length(coalesce(p->>'address',''))>2000 OR (coalesce(p->>'gstin','')<>'' AND p->>'gstin' !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$') THEN RAISE EXCEPTION 'Invalid customer'; END IF;
IF v_id IS NULL THEN INSERT INTO public.customers(name,email,phone,address,gstin,notes) VALUES(trim(p->>'name'),p->>'email',p->>'phone',p->>'address',p->>'gstin',p->>'notes') RETURNING id INTO v_id; ELSE UPDATE public.customers SET name=trim(p->>'name'),email=p->>'email',phone=p->>'phone',address=p->>'address',gstin=p->>'gstin',notes=p->>'notes',revision=revision+1 WHERE id=v_id; END IF;
ELSIF k='warehouses' THEN
IF length(coalesce(p->>'address',''))>2000 THEN RAISE EXCEPTION 'Invalid address'; END IF;
IF v_id IS NULL THEN INSERT INTO public.warehouses(name,code,address,notes) VALUES(trim(p->>'name'),p->>'code',p->>'address',p->>'notes') RETURNING id INTO v_id; ELSE UPDATE public.warehouses SET name=trim(p->>'name'),code=p->>'code',address=p->>'address',notes=p->>'notes',revision=revision+1 WHERE id=v_id; END IF;
ELSIF k='expenses' THEN
IF v_id IS NULL THEN INSERT INTO public.expenses(name,category,amount_minor,expense_date,reference,notes) VALUES(trim(p->>'name'),p->>'category',(p->>'amount_minor')::bigint,(p->>'expense_date')::date,p->>'reference',p->>'notes') RETURNING id INTO v_id; ELSE UPDATE public.expenses SET name=trim(p->>'name'),category=p->>'category',amount_minor=(p->>'amount_minor')::bigint,expense_date=(p->>'expense_date')::date,reference=p->>'reference',notes=p->>'notes',revision=revision+1 WHERE id=v_id; END IF;
ELSE
IF NOT EXISTS(SELECT 1 FROM public.suppliers WHERE id=(p->>'supplier_id')::uuid AND active) OR NOT EXISTS(SELECT 1 FROM public.materials WHERE id=(p->>'material_id')::uuid AND active) OR length(coalesce(p->>'supplier_fragrance_name',''))>160 THEN RAISE EXCEPTION 'Invalid quotation references'; END IF;
IF v_id IS NULL THEN INSERT INTO public.supplier_quotations(name,supplier_id,material_id,supplier_fragrance_name,unit_price_minor,minimum_quantity,valid_until,notes) VALUES(trim(p->>'name'),(p->>'supplier_id')::uuid,(p->>'material_id')::uuid,p->>'supplier_fragrance_name',(p->>'unit_price_minor')::bigint,(p->>'minimum_quantity')::numeric,(p->>'valid_until')::date,p->>'notes') RETURNING id INTO v_id; ELSE UPDATE public.supplier_quotations SET name=trim(p->>'name'),supplier_id=(p->>'supplier_id')::uuid,material_id=(p->>'material_id')::uuid,supplier_fragrance_name=p->>'supplier_fragrance_name',unit_price_minor=(p->>'unit_price_minor')::bigint,minimum_quantity=(p->>'minimum_quantity')::numeric,valid_until=(p->>'valid_until')::date,notes=p->>'notes',revision=revision+1 WHERE id=v_id; END IF;
END IF;
PERFORM public.hub_audit('register.saved',k,v_id::text); RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.save_register(text,jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.save_register(text,jsonb) TO authenticated;
CREATE FUNCTION public.save_register(k text,p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.save_register(k,p) $$;
REVOKE ALL ON FUNCTION public.save_register(text,jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.save_register(text,jsonb) TO authenticated;
CREATE FUNCTION hub_private.move_stock(m uuid,w uuid,q numeric,op uuid,why text,src uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF q=0 OR q<>round(q,3) THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
INSERT INTO public.stock_balances(material_id,warehouse_id) VALUES(m,w) ON CONFLICT(material_id,warehouse_id) DO NOTHING;
UPDATE public.stock_balances SET quantity=quantity+q,updated_at=now() WHERE material_id=m AND warehouse_id=w;
INSERT INTO public.stock_movements(operation_key,material_id,warehouse_id,quantity,reason,source_id,actor_id) VALUES(op,m,w,q,why,src,auth.uid()); END $$;
REVOKE ALL ON FUNCTION hub_private.move_stock(uuid,uuid,numeric,uuid,text,uuid) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION hub_private.stock_action(p jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE op uuid:=(p->>'operation_key')::uuid; prev public.operation_receipts; m uuid:=(p->>'material_id')::uuid; w uuid:=(p->>'warehouse_id')::uuid; dest uuid:=nullif(p->>'destination_id','')::uuid; q numeric:=(p->>'quantity')::numeric; kind text:=p->>'kind'; result jsonb;
BEGIN
IF NOT public.has_permission(CASE kind WHEN 'adjust' THEN 'inventory.adjust' WHEN 'transfer' THEN 'inventory.manage' ELSE '' END) THEN RAISE EXCEPTION 'Not authorized'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0)); SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op;
IF prev.id IS NOT NULL THEN IF prev.actor_id<>auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Operation key reused'; END IF; RETURN prev.result; END IF;
IF q=0 OR abs(q)>999999999 OR q<>round(q,3) OR length(trim(coalesce(p->>'reason','')))=0 OR length(p->>'reason')>500 THEN RAISE EXCEPTION 'Invalid movement'; END IF;
PERFORM id FROM public.materials WHERE id=m AND active FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Invalid material'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=w AND active) THEN RAISE EXCEPTION 'Invalid warehouse'; END IF;
IF kind='transfer' THEN IF q<=0 OR dest=w OR dest IS NULL OR NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=dest AND active) THEN RAISE EXCEPTION 'Invalid transfer'; END IF; PERFORM hub_private.move_stock(m,w,-q,op,p->>'reason',NULL); PERFORM hub_private.move_stock(m,dest,q,op,p->>'reason',NULL);
ELSE PERFORM hub_private.move_stock(m,w,q,op,p->>'reason',NULL); END IF;
result:=jsonb_build_object('operation_key',op); INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,result); PERFORM public.hub_audit('inventory.'||kind,'stock_movements',op::text); RETURN result;
END $$;
REVOKE ALL ON FUNCTION hub_private.stock_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.stock_action(jsonb) TO authenticated;
CREATE FUNCTION public.stock_action(p jsonb) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.stock_action(p) $$;
REVOKE ALL ON FUNCTION public.stock_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.stock_action(jsonb) TO authenticated;
CREATE FUNCTION hub_private.purchase_action(p jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid:=nullif(p->>'id','')::uuid; act text:=p->>'action'; po public.purchase_orders; ln jsonb; qty numeric; received numeric; lines jsonb:='[]'; op uuid; prev public.operation_receipts; m uuid;
BEGIN
IF NOT public.has_permission('suppliers.manage') THEN RAISE EXCEPTION 'Not authorized'; END IF;
IF act='create' THEN
IF jsonb_typeof(p->'lines')<>'array' OR jsonb_array_length(p->'lines') NOT BETWEEN 1 AND 50 OR length(coalesce(p->>'notes',''))>10000 THEN RAISE EXCEPTION 'Invalid purchase'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.suppliers WHERE id=(p->>'supplier_id')::uuid AND active) OR NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=(p->>'warehouse_id')::uuid AND active) THEN RAISE EXCEPTION 'Invalid references'; END IF;
IF (SELECT count(DISTINCT x->>'material_id') FROM jsonb_array_elements(p->'lines') x)<>jsonb_array_length(p->'lines') THEN RAISE EXCEPTION 'Duplicate materials'; END IF;
FOR ln IN SELECT value FROM jsonb_array_elements(p->'lines') LOOP
qty:=(ln->>'quantity')::numeric;
IF qty<=0 OR qty>999999999 OR qty<>round(qty,3) OR (ln->>'unit_price_minor')::numeric NOT BETWEEN 0 AND 9007199254740991 OR (ln->>'unit_price_minor')::numeric<>trunc((ln->>'unit_price_minor')::numeric) OR round(qty*(ln->>'unit_price_minor')::numeric)>9007199254740991 OR NOT EXISTS(SELECT 1 FROM public.materials WHERE id=(ln->>'material_id')::uuid AND active) THEN RAISE EXCEPTION 'Invalid purchase line'; END IF;
lines:=lines||jsonb_build_array(jsonb_build_object('material_id',ln->>'material_id','quantity',qty,'unit_price_minor',(ln->>'unit_price_minor')::bigint,'received',0));
END LOOP;
INSERT INTO public.purchase_orders(supplier_id,warehouse_id,lines,notes) VALUES((p->>'supplier_id')::uuid,(p->>'warehouse_id')::uuid,lines,coalesce(p->>'notes','')) RETURNING id INTO v_id;
ELSE
IF act='receive' THEN
op:=(p->>'operation_key')::uuid; PERFORM pg_advisory_xact_lock(hashtextextended(op::text,0)); SELECT * INTO prev FROM public.operation_receipts WHERE operation_key=op; IF prev.id IS NOT NULL THEN IF prev.actor_id<>auth.uid() OR prev.payload<>p THEN RAISE EXCEPTION 'Operation key reused'; END IF; RETURN (prev.result->>'id')::uuid; END IF;
END IF;
SELECT * INTO po FROM public.purchase_orders WHERE id=v_id FOR UPDATE;
IF po.id IS NULL OR po.revision IS DISTINCT FROM (p->>'revision')::integer THEN RAISE EXCEPTION 'Record changed; reload'; END IF;
IF act='approve' AND po.status='draft' THEN UPDATE public.purchase_orders SET status='approved',revision=revision+1 WHERE id=v_id;
ELSIF act='cancel' AND po.status IN ('draft','approved') THEN UPDATE public.purchase_orders SET status='cancelled',revision=revision+1 WHERE id=v_id;
ELSIF act='receive' AND po.status IN ('approved','partial') THEN
m:=(p->>'material_id')::uuid; qty:=(p->>'quantity')::numeric;
IF qty<=0 OR qty>999999999 OR qty<>round(qty,3) THEN RAISE EXCEPTION 'Invalid receipt quantity'; END IF;
PERFORM id FROM public.materials WHERE id=m AND active FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Invalid material'; END IF;
IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(po.lines) x WHERE (x->>'material_id')::uuid=m) THEN RAISE EXCEPTION 'Material not ordered'; END IF;
FOR ln IN SELECT value FROM jsonb_array_elements(po.lines) LOOP
IF (ln->>'material_id')::uuid=m THEN received:=(ln->>'received')::numeric+qty; IF received>(ln->>'quantity')::numeric THEN RAISE EXCEPTION 'Receipt exceeds ordered quantity'; END IF; ln:=jsonb_set(ln,'{received}',to_jsonb(received)); END IF; lines:=lines||jsonb_build_array(ln);
END LOOP;
PERFORM hub_private.move_stock(m,po.warehouse_id,qty,op,'Purchase receipt',po.id);
UPDATE public.purchase_orders SET lines=hub_private.purchase_action.lines,status=CASE WHEN EXISTS(SELECT 1 FROM jsonb_array_elements(hub_private.purchase_action.lines) x WHERE (x->>'received')::numeric<(x->>'quantity')::numeric) THEN 'partial' ELSE 'received' END,revision=revision+1 WHERE id=v_id;
INSERT INTO public.operation_receipts(operation_key,actor_id,payload,result) VALUES(op,auth.uid(),p,jsonb_build_object('id',v_id));
ELSE RAISE EXCEPTION 'Invalid purchase transition'; END IF;
END IF;
PERFORM public.hub_audit('purchase.'||act,'purchase_orders',v_id::text); RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION hub_private.purchase_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION hub_private.purchase_action(jsonb) TO authenticated;
CREATE FUNCTION public.purchase_action(p jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT hub_private.purchase_action(p) $$;
REVOKE ALL ON FUNCTION public.purchase_action(jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.purchase_action(jsonb) TO authenticated;
CREATE TRIGGER customers_updated BEFORE UPDATE ON public.customers FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at(); CREATE TRIGGER warehouses_updated BEFORE UPDATE ON public.warehouses FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at(); CREATE TRIGGER expenses_updated BEFORE UPDATE ON public.expenses FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at(); CREATE TRIGGER quotations_updated BEFORE UPDATE ON public.supplier_quotations FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at(); CREATE TRIGGER purchases_updated BEFORE UPDATE ON public.purchase_orders FOR EACH ROW EXECUTE FUNCTION public.hub_touch_updated_at();