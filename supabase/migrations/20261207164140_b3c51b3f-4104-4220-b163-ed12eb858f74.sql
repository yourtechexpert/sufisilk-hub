DO $fix$ DECLARE def text; BEGIN
SELECT pg_get_functiondef('hub_private.save_product_draft(jsonb)'::regprocedure) INTO def;
def:=replace(def,$a$IF old.status <> 'draft' THEN$a$,$a$IF old.product_type IS DISTINCT FROM p->>'product_type' AND EXISTS(SELECT 1 FROM public.product_variations WHERE product_id=v_id) THEN RAISE EXCEPTION 'Cannot change type with existing variations'; END IF;
IF old.status <> 'draft' THEN$a$);EXECUTE def;
SELECT pg_get_functiondef('hub_private.variation_action(jsonb)'::regprocedure) INTO def;
def:=replace(def,$a$AND old.product_id<>(p->>'product_id')::uuid$a$,$a$AND (old.product_id<>(p->>'product_id')::uuid OR old.size IS DISTINCT FROM p->>'size')$a$);EXECUTE def;
SELECT pg_get_functiondef('hub_private.purchase_action(jsonb)'::regprocedure) INTO def;
def:=replace(def,$a$INSERT INTO public.purchase_orders(supplier_id$a$,$a$IF (SELECT sum(round((x->>'quantity')::numeric*(x->>'unit_price_minor')::numeric)) FROM jsonb_array_elements(v_lines) x)>9007199254740991 THEN RAISE EXCEPTION 'Purchase total exceeds supported money range'; END IF;
INSERT INTO public.purchase_orders(supplier_id$a$);EXECUTE def;
END $fix$;