create table public.channel_listings (
  id uuid primary key default gen_random_uuid(),
  variation_id uuid not null references public.product_variations(id),
  channel text not null check (channel in ('website','amazon','flipkart','myntra')),
  channel_sku text not null default '',
  title text not null default '',
  description text not null default '',
  category_mapping text not null default '',
  status text not null default 'draft' check (status in ('draft','ready','paused')),
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (variation_id, channel)
);
grant select on public.channel_listings to authenticated;
grant all on public.channel_listings to service_role;
alter table public.channel_listings enable row level security;
create policy "Catalogue viewers read channel listings" on public.channel_listings for select to authenticated using (public.has_permission('catalog.view'));
create trigger channel_listings_touch before update on public.channel_listings for each row execute function public.hub_touch_updated_at();

create or replace function hub_private.channel_listing_action(p jsonb) returns uuid
language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid := nullif(p->>'id','')::uuid; old public.channel_listings; act text := p->>'action';
begin
  if not public.is_active_staff() or not public.has_permission(case when act='save' then 'catalog.edit' else 'catalog.publish' end) then raise exception 'Not authorized'; end if;
  if v_id is not null then
    select * into old from public.channel_listings where id=v_id for update;
    if old.id is null or old.revision is distinct from (p->>'revision')::integer then raise exception 'Record changed'; end if;
  end if;
  if act='save' then
    if length(coalesce(p->>'title',''))>500 or length(coalesce(p->>'description',''))>20000 or length(coalesce(p->>'channel_sku',''))>120 then raise exception 'Listing field too long'; end if;
    if v_id is null then
      insert into public.channel_listings(variation_id,channel,channel_sku,title,description,category_mapping)
      values((p->>'variation_id')::uuid,p->>'channel',trim(coalesce(p->>'channel_sku','')),coalesce(p->>'title',''),coalesce(p->>'description',''),coalesce(p->>'category_mapping','')) returning id into v_id;
    else
      update public.channel_listings set channel_sku=trim(coalesce(p->>'channel_sku','')),title=coalesce(p->>'title',''),description=coalesce(p->>'description',''),category_mapping=coalesce(p->>'category_mapping',''),status='draft',revision=revision+1 where id=v_id;
    end if;
  elsif act='ready' and v_id is not null then
    if old.channel_sku='' or old.title='' then raise exception 'Channel SKU and title are required before marking ready'; end if;
    update public.channel_listings set status='ready',revision=revision+1 where id=v_id;
  elsif act='pause' and v_id is not null then
    update public.channel_listings set status='paused',revision=revision+1 where id=v_id;
  else raise exception 'Invalid listing action'; end if;
  perform public.hub_audit('channel_listing.'||act,'channel_listings',v_id::text,jsonb_build_object('channel',coalesce(p->>'channel',old.channel)));
  return v_id;
end $$;
revoke all on function hub_private.channel_listing_action(jsonb) from public, anon;
grant execute on function hub_private.channel_listing_action(jsonb) to authenticated;
create or replace function public.channel_listing_action(p jsonb) returns uuid language sql set search_path to 'public' as $$ select hub_private.channel_listing_action(p) $$;
revoke execute on function public.channel_listing_action(jsonb) from public, anon;
grant execute on function public.channel_listing_action(jsonb) to authenticated;