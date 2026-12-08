create or replace function public.low_stock_page(p_q text, p_page integer)
returns jsonb language plpgsql stable security invoker set search_path = public as $$
declare v_q text := left(coalesce(p_q,''),100); v_page int := greatest(coalesce(p_page,0),0); r jsonb;
begin
  if not public.has_permission('inventory.view') then raise exception 'Not authorized' using errcode='42501'; end if;
  with m as (
    select m.id, m.name, m.internal_code, m.category, m.unit, nullif(m.reorder_level,'')::numeric as reorder,
      coalesce((select sum(b.quantity) from stock_balances b where b.material_id=m.id),0) as on_hand
    from materials m
    where m.active and nullif(m.reorder_level,'') is not null
      and (v_q='' or m.name ilike '%'||v_q||'%' or m.internal_code ilike '%'||v_q||'%')
  ), f as (select * from m where on_hand <= reorder)
  select jsonb_build_object('total',(select count(*) from f),
    'rows',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'internal_code',internal_code,'category',category,'unit',unit,
      'reorder_level',reorder::text,'on_hand',on_hand::text,'shortfall',(reorder-on_hand)::text) order by (reorder-on_hand) desc, name)
      from (select * from f order by (reorder-on_hand) desc, name limit 25 offset v_page*25) x),'[]'::jsonb)) into r;
  return r;
end $$;
revoke execute on function public.low_stock_page(text,integer) from public, anon;
grant execute on function public.low_stock_page(text,integer) to authenticated, service_role;