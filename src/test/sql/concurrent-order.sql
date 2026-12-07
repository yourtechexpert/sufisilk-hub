SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
SET ROLE authenticated;
SELECT public.order_action(jsonb_build_object('action','create','operation_key',gen_random_uuid(),'customer_id',(SELECT id FROM public.customers WHERE name='Test customer'),'warehouse_id',(SELECT id FROM public.warehouses WHERE code='A'),'channel','manual','payment_method','prepaid','notes','Concurrent isolated order','lines',jsonb_build_array(jsonb_build_object('variation_id',(SELECT id FROM public.product_variations WHERE sku='TEST-50'),'quantity',1,'tax_bps',1800))));
