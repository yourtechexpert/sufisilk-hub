ALTER TABLE public.production_batches ADD COLUMN sellable_quantity integer, ADD COLUMN rejected_quantity integer, ADD CONSTRAINT production_output_bounds CHECK(sellable_quantity IS NULL OR (sellable_quantity BETWEEN 0 AND quantity AND rejected_quantity=quantity-sellable_quantity));
DO $$ DECLARE d text; BEGIN
 d:=pg_get_functiondef('hub_private.production_action(jsonb)'::regprocedure);
 d:=replace(d,'IF act=''approve'' THEN','IF act=''approve'' THEN');
 IF d NOT LIKE '%IF act=''approve''%' THEN RAISE EXCEPTION 'Approval anchor missing'; END IF;
 d:=replace(d,'IF act=''approve'' THEN', 'IF act=''approve'' THEN n:=coalesce((p->>''sellable_quantity'')::integer,b.quantity); IF n NOT BETWEEN 1 AND b.quantity THEN RAISE EXCEPTION ''Sellable output must be between one and planned quantity; reject an all-failed batch''; END IF; UPDATE public.production_batches SET sellable_quantity=n,rejected_quantity=quantity-n WHERE id=v_id;');
 d:=replace(d,'VALUES(b.variation_id,b.warehouse_id,b.quantity)', 'VALUES(b.variation_id,b.warehouse_id,n)');
 d:=replace(d,'quantity=finished_balances.quantity+b.quantity','quantity=finished_balances.quantity+n');
 d:=replace(d,'VALUES(b.variation_id,b.warehouse_id,b.quantity,v_id','VALUES(b.variation_id,b.warehouse_id,n,v_id');
 IF d NOT LIKE '%warehouse_id,n)%' THEN RAISE EXCEPTION 'Finished quantity anchor missing'; END IF;
 EXECUTE d;
END $$;
DO $$ DECLARE d text; BEGIN
 d:=pg_get_functiondef('hub_private.manufacturing_cost_page(text,integer)'::regprocedure);
 d:=replace(d,'CASE WHEN b.status=''approved'' THEN b.quantity ELSE 0 END','CASE WHEN b.status=''approved'' THEN coalesce(b.sellable_quantity,b.quantity) ELSE 0 END');
 d:=replace(d,'::numeric/b.quantity','::numeric/coalesce(b.sellable_quantity,b.quantity)');
 EXECUTE d;
END $$;
CREATE OR REPLACE FUNCTION hub_private.manufacturing_estimate(p jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE f public.formulations; w uuid:= (p->>'warehouse_id')::uuid; n integer:=(p->>'quantity')::integer; extra bigint:=(p->>'additional_cost_minor')::bigint; ln jsonb; s public.stock_balances; val public.material_valuations; m public.materials; required numeric; total numeric:=0; known boolean:=true; lines jsonb:='[]'; line_cost numeric;
BEGIN
IF NOT public.has_permission('manufacturing.costs.view') THEN RAISE EXCEPTION 'Not authorized'; END IF;
SELECT * INTO f FROM public.formulations WHERE id=(p->>'formulation_id')::uuid;
IF f.id IS NULL OR n NOT BETWEEN 1 AND 1000000 OR extra NOT BETWEEN 0 AND 9007199254740991 OR NOT EXISTS(SELECT 1 FROM public.warehouses WHERE id=w AND active) THEN RAISE EXCEPTION 'Invalid estimate'; END IF;
FOR ln IN SELECT value FROM jsonb_array_elements(f.lines) LOOP
SELECT * INTO m FROM public.materials WHERE id=(ln->>'material_id')::uuid;
SELECT * INTO s FROM public.stock_balances WHERE material_id=m.id AND warehouse_id=w;
SELECT * INTO val FROM public.material_valuations WHERE material_id=m.id AND warehouse_id=w;
required:=(ln->>'quantity')::numeric*n;
line_cost:=CASE WHEN val.cost_known AND s.quantity>0 THEN round(required*val.value_minor/s.quantity) ELSE NULL END;
known:=known AND line_cost IS NOT NULL; total:=total+coalesce(line_cost,0);
lines:=lines||jsonb_build_array(jsonb_build_object('material',m.name,'category',m.category,'unit',m.unit,'required_quantity',required,'available_quantity',coalesce(s.quantity,0),'cost_minor',line_cost));
END LOOP;
IF total+extra>9007199254740991 THEN RAISE EXCEPTION 'Estimate exceeds safe limit'; END IF;
RETURN jsonb_build_object('formulation',f.name,'revision',f.revision,'quantity',n,'lines',lines,'cost_known',known,'material_cost_minor',CASE WHEN known THEN total ELSE NULL END,'additional_cost_minor',extra,'total_minor',CASE WHEN known THEN total+extra ELSE NULL END,'unit_cost_minor',CASE WHEN known THEN round((total+extra)/n) ELSE NULL END);
END $$;
CREATE OR REPLACE FUNCTION public.manufacturing_estimate(p jsonb) RETURNS jsonb LANGUAGE sql SET search_path=public AS $$ SELECT hub_private.manufacturing_estimate(p) $$;
REVOKE ALL ON FUNCTION hub_private.manufacturing_estimate(jsonb),public.manufacturing_estimate(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION hub_private.manufacturing_estimate(jsonb),public.manufacturing_estimate(jsonb) TO authenticated;