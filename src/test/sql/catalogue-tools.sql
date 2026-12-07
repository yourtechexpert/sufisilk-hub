RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);SELECT set_config('request.jwt.claim.role','authenticated',false);SET ROLE authenticated;
DO $$ DECLARE a uuid; b uuid; dup uuid; payload jsonb; rev integer; BEGIN
payload:=jsonb_build_object('operation_key',gen_random_uuid(),'records',jsonb_build_array(jsonb_build_object('name','Local draft A','slug','local-draft-a','product_type','perfume','description',E'Original full text\nSecond line','short_description','Exact short')));
PERFORM public.catalogue_batch(payload);PERFORM public.catalogue_batch(payload);SELECT id INTO a FROM public.products WHERE slug='local-draft-a';
IF (SELECT count(*) FROM public.products WHERE slug='local-draft-a')<>1 THEN RAISE EXCEPTION 'Batch retry duplicated products';END IF;
b:=public.save_product_draft('{"name":"Local draft B","slug":"local-draft-b","product_type":"attar","description":"Full B","short_description":""}');
PERFORM public.save_catalogue_details(jsonb_build_object('id',a,'revision',1,'details',jsonb_build_object('categories',jsonb_build_array('Original category'),'ingredients','Full original ingredients','hsn','330300','gst_bps',1800)));
IF (SELECT content->'hub_catalogue'->>'ingredients' FROM public.products WHERE id=a)<>'Full original ingredients' OR (SELECT description FROM public.products WHERE id=a)<>E'Original full text\nSecond line' THEN RAISE EXCEPTION 'Enrichment altered original content';END IF;
BEGIN PERFORM public.catalogue_batch(jsonb_build_object('operation_key',gen_random_uuid(),'records',jsonb_build_array(jsonb_build_object('name','Must rollback','slug','must-rollback','product_type','perfume','description','','short_description',''),jsonb_build_object('id',b,'revision',999,'name','Stale','slug','local-draft-b','product_type','attar','description','','short_description',''))));RAISE EXCEPTION 'TEST FAILED: stale batch accepted';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
IF EXISTS(SELECT 1 FROM public.products WHERE slug='must-rollback') THEN RAISE EXCEPTION 'Batch rollback failed';END IF;
payload:=jsonb_build_object('operation_key',gen_random_uuid(),'records',jsonb_build_array(jsonb_build_object('id',a,'revision',2,'details',jsonb_build_object('categories',jsonb_build_array('Bulk category'))),jsonb_build_object('id',b,'revision',1,'details',jsonb_build_object('categories',jsonb_build_array('Bulk category')))));
PERFORM public.catalogue_bulk_details(payload);PERFORM public.catalogue_bulk_details(payload);
IF (SELECT revision FROM public.products WHERE id=a)<>3 OR (SELECT revision FROM public.products WHERE id=b)<>2 THEN RAISE EXCEPTION 'Bulk retry changed revisions';END IF;
dup:=public.catalogue_lifecycle(jsonb_build_object('action','duplicate','id',a,'revision',3,'name','Local copied draft','slug','local-copied-draft'));
IF (SELECT status FROM public.products WHERE id=dup)<>'draft' OR EXISTS(SELECT 1 FROM public.product_variations WHERE product_id=dup) OR (SELECT description FROM public.products WHERE id=dup)<>E'Original full text\nSecond line' THEN RAISE EXCEPTION 'Duplication copied approvals or changed content';END IF;
PERFORM public.catalogue_lifecycle(jsonb_build_object('action','archive','id',dup,'revision',1));
IF (SELECT status FROM public.products WHERE id=dup)<>'archived' THEN RAISE EXCEPTION 'Archive failed';END IF;
BEGIN PERFORM public.save_catalogue_details(jsonb_build_object('id',a,'revision',3,'details',jsonb_build_object('images',jsonb_build_array('https://user:secret@example.invalid/image.png'))));RAISE EXCEPTION 'TEST FAILED: credential image accepted';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;
PERFORM public.catalogue_export_audit(ARRAY[a,b]);
IF NOT EXISTS(SELECT 1 FROM public.audit_logs WHERE action='catalogue.export_prepared') THEN RAISE EXCEPTION 'Export audit missing';END IF;
END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);SET ROLE authenticated;
DO $$ BEGIN BEGIN PERFORM public.catalogue_export_audit(ARRAY[(SELECT id FROM public.products LIMIT 1)]);RAISE EXCEPTION 'TEST FAILED: viewer export';EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE 'TEST FAILED%' THEN RAISE;END IF;END;END $$;
RESET ROLE;SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
\echo PASS: atomic draft batches, revisions, preserved descriptions, enrichment, duplication, archive and export authorization
