SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
SET ROLE authenticated;
DO $$ DECLARE product uuid; rev integer; BEGIN
SELECT id,revision INTO product,rev FROM public.products WHERE slug='test-perfume';
PERFORM public.publish_catalogue(jsonb_build_object('action','publish','id',product,'revision',rev,'images',jsonb_build_array('https://example.invalid/test-image.jpg')));
END $$;
RESET ROLE;
SET ROLE anon;
DO $$ DECLARE payload jsonb; BEGIN
payload:=public.read_public_catalogue('test-perfume',0);
IF jsonb_array_length(payload)<>1 OR payload->0->>'name'<>'Test perfume' OR payload->0 ? 'cost' OR payload->0 ? 'supplier_id' OR payload->0 ? 'snapshot' OR payload->0->'variations'->0 ? 'quantity' THEN RAISE EXCEPTION 'TEST FAILED: public projection'; END IF;
IF has_table_privilege('anon','public.products','SELECT') OR has_table_privilege('anon','public.formulations','SELECT') OR has_table_privilege('anon','public.orders','SELECT') THEN RAISE EXCEPTION 'TEST FAILED: anonymous private table access'; END IF;
IF EXISTS(SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='hub_private' AND p.proname NOT IN ('read_public_catalogue','read_public_content') AND has_function_privilege('anon',p.oid,'EXECUTE')) THEN RAISE EXCEPTION 'TEST FAILED: anonymous elevated implementation access'; END IF;
END $$;
RESET ROLE;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
SET ROLE authenticated;
DO $$ DECLARE product uuid; rev integer; BEGIN
SELECT id,revision INTO product,rev FROM public.products WHERE slug='test-perfume';
PERFORM public.publish_catalogue(jsonb_build_object('action','withdraw','id',product,'revision',rev));
END $$;
RESET ROLE;
SET ROLE anon;
DO $$ BEGIN IF jsonb_array_length(public.read_public_catalogue('',0))<>0 THEN RAISE EXCEPTION 'TEST FAILED: withdrawn public visibility'; END IF; END $$;
RESET ROLE;
SELECT 'PASS: reviewed public projection, anonymous private-data denial, narrow public RPC and publication withdrawal' AS result;
