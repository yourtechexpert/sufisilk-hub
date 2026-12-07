DO $gst$
DECLARE current_settings public.document_settings;
BEGIN
SELECT * INTO current_settings FROM public.document_settings WHERE id=1 FOR UPDATE;
IF current_settings.id IS NULL OR current_settings.revision<>1 OR current_settings.legal_name<>'' OR current_settings.address<>'' OR current_settings.gstin<>'' OR current_settings.state_code<>'' OR current_settings.signature_name<>'' THEN
RAISE EXCEPTION 'Invoice settings changed; review before importing certificate details';
END IF;
UPDATE public.document_settings
SET legal_name='SARFRAZ AHMAD FAROOQUI',
address=E'Building No./Flat No.: PLOT NO A 23\nRoad/Street: KURSI ROAD BKT\nNearby Landmark: SCORPIO CLUB ROAD\nLocality/Sub Locality: BASHA\nCity/Town/Village: Basha\nDistrict: Lucknow\nState: Uttar Pradesh\nPIN Code: 226026',
gstin='09AAQPF3523M2ZC',state_code='09',revision=revision+1,updated_at=now()
WHERE id=1;
PERFORM public.hub_audit('documents.gst_certificate_imported','document_settings','1',jsonb_build_object('source','GST_REGISTRATION.pdf','certificate_issue_date','2026-11-30','source_type','user_supplied_certificate','updated_fields',jsonb_build_array('legal_name','address','gstin','state_code'),'signatory_confirmed',false,'execution_context','authorized_project_migration'));
END;
$gst$;