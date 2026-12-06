-- SUFISILK Business Hub — Phase 5A foundation (DRAFT, NOT YET APPLIED)
-- Target: existing Supabase project pbgenliimnwzltvdzirt (shared with the storefront).
-- Before applying: inspect the live schema; if equivalent tables exist, adapt this file
-- instead of creating duplicates. All objects are namespaced hub_-free but checked with IF NOT EXISTS.

-- 1. Types ---------------------------------------------------------------
do $$ begin
  create type public.staff_role as enum ('super_admin','administrator','product_manager','inventory_manager',
    'content_manager','marketing_manager','finance_manager','customer_support','viewer');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.staff_status as enum ('invited','active','suspended','deactivated');
exception when duplicate_object then null; end $$;

-- 2. Tables --------------------------------------------------------------
create table if not exists public.staff_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role public.staff_role,
  status public.staff_status not null default 'invited',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  role public.staff_role not null,
  permission text not null,
  primary key (role, permission)
);

create table if not exists public.business_settings (
  id smallint primary key default 1 check (id = 1),
  business_name text not null default 'SUFISILK',
  business_email text not null default 'sarfrazfarooqui777@gmail.com',
  currency text not null default 'INR' check (currency = 'INR'),
  timezone text not null default 'Asia/Kolkata' check (timezone = 'Asia/Kolkata'),
  country text not null default 'India' check (country = 'India'),
  brand_display_name text not null default 'SUFISILK',
  brand_tagline text not null default '',
  session_timeout_minutes int not null default 480 check (session_timeout_minutes between 15 and 1440),
  require_mfa_for_admins boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
insert into public.business_settings (id) values (1) on conflict do nothing;

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  actor_id uuid references auth.users(id),
  actor_email text,
  action text not null,
  entity text,
  entity_id text,
  details jsonb not null default '{}'::jsonb
);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);

-- 3. Permission seed (mirrors src/lib/permissions.ts) ---------------------
insert into public.role_permissions (role, permission)
select 'super_admin', p from unnest(array['dashboard.view','activity.view','orders.view','orders.manage','customers.view',
  'customers.manage','catalog.view','catalog.manage','inventory.view','inventory.manage','manufacturing.view',
  'manufacturing.costs.view','manufacturing.manage','suppliers.view','suppliers.manage','content.manage','marketing.manage',
  'channels.manage','finance.view','finance.manage','reports.view','staff.view','staff.manage','roles.manage','audit.view',
  'settings.view','settings.manage']) p
on conflict do nothing;
insert into public.role_permissions (role, permission)
select 'administrator', permission from public.role_permissions where role = 'super_admin' and permission <> 'roles.manage'
on conflict do nothing;
insert into public.role_permissions (role, permission) values
  ('product_manager','dashboard.view'),('product_manager','catalog.view'),('product_manager','catalog.manage'),
  ('product_manager','inventory.view'),('product_manager','reports.view'),
  ('inventory_manager','dashboard.view'),('inventory_manager','catalog.view'),('inventory_manager','inventory.view'),
  ('inventory_manager','inventory.manage'),('inventory_manager','manufacturing.view'),('inventory_manager','suppliers.view'),
  ('inventory_manager','reports.view'),
  ('content_manager','dashboard.view'),('content_manager','catalog.view'),('content_manager','content.manage'),
  ('marketing_manager','dashboard.view'),('marketing_manager','catalog.view'),('marketing_manager','customers.view'),
  ('marketing_manager','marketing.manage'),('marketing_manager','reports.view'),
  ('finance_manager','dashboard.view'),('finance_manager','orders.view'),('finance_manager','finance.view'),
  ('finance_manager','finance.manage'),('finance_manager','manufacturing.costs.view'),('finance_manager','suppliers.view'),
  ('finance_manager','reports.view'),
  ('customer_support','dashboard.view'),('customer_support','orders.view'),('customer_support','customers.view'),
  ('customer_support','customers.manage'),('customer_support','catalog.view'),
  ('viewer','dashboard.view')
on conflict do nothing;

-- 4. Authorization helpers (SECURITY DEFINER, fixed search_path) ----------
create or replace function public.has_permission(p_permission text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.staff_members s
    join public.role_permissions rp on rp.role = s.role
    where s.user_id = auth.uid() and s.status = 'active' and rp.permission = p_permission
  );
$$;

create or replace function public.is_active_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_members where user_id = auth.uid() and status = 'active');
$$;

create or replace function public.log_activity(p_action text, p_entity text, p_entity_id text, p_details jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_active_staff() then raise exception 'not authorized'; end if;
  insert into public.audit_logs (actor_id, actor_email, action, entity, entity_id, details)
  values (auth.uid(), (select email from public.staff_members where user_id = auth.uid()),
          left(p_action, 120), left(p_entity, 60), left(p_entity_id, 120), coalesce(p_details, '{}'::jsonb));
end $$;

create or replace function public.admin_update_staff(p_user_id uuid, p_role public.staff_role, p_status public.staff_status)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_permission('staff.manage') then raise exception 'not authorized'; end if;
  if p_user_id = auth.uid() then raise exception 'cannot change own account'; end if;
  if p_role = 'super_admin' and not public.has_permission('roles.manage') then raise exception 'not authorized'; end if;
  if exists (select 1 from public.staff_members where user_id = p_user_id and role = 'super_admin')
     and not public.has_permission('roles.manage') then raise exception 'not authorized'; end if;
  update public.staff_members set role = coalesce(p_role, role), status = coalesce(p_status, status), updated_at = now()
  where user_id = p_user_id;
  perform public.log_activity('staff.updated', 'staff', p_user_id::text,
    jsonb_build_object('role', p_role, 'status', p_status));
end $$;

create or replace function public.update_business_settings(p jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_permission('settings.manage') then raise exception 'not authorized'; end if;
  update public.business_settings set
    business_name = left(trim(p->>'business_name'), 80),
    business_email = left(trim(p->>'business_email'), 254),
    brand_display_name = left(trim(p->>'brand_display_name'), 40),
    brand_tagline = left(coalesce(p->>'brand_tagline', ''), 120),
    session_timeout_minutes = (p->>'session_timeout_minutes')::int,
    require_mfa_for_admins = (p->>'require_mfa_for_admins')::boolean,
    updated_at = now(), updated_by = auth.uid()
  where id = 1;
  perform public.log_activity('settings.updated', 'business_settings', '1', p);
end $$;

-- 5. Owner provisioning: Super Admin only after the owner's email is verified --
create or replace function public.provision_owner()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'sarfrazfarooqui777@gmail.com' and new.email_confirmed_at is not null then
    insert into public.staff_members (user_id, email, role, status)
    values (new.id, lower(new.email), 'super_admin', 'active')
    on conflict (user_id) do update set role = 'super_admin', status = 'active';
  end if;
  return new;
end $$;
drop trigger if exists provision_owner_trg on auth.users;
create trigger provision_owner_trg after insert or update of email_confirmed_at on auth.users
  for each row execute function public.provision_owner();

-- 6. Row Level Security + explicit grants ---------------------------------
alter table public.staff_members enable row level security;
alter table public.role_permissions enable row level security;
alter table public.business_settings enable row level security;
alter table public.audit_logs enable row level security;

revoke all on public.staff_members, public.role_permissions, public.business_settings, public.audit_logs from anon, authenticated;
grant select on public.staff_members, public.role_permissions, public.business_settings, public.audit_logs to authenticated;
revoke all on function public.has_permission(text), public.is_active_staff(), public.log_activity(text,text,text,jsonb),
  public.admin_update_staff(uuid, public.staff_role, public.staff_status), public.update_business_settings(jsonb),
  public.provision_owner() from public, anon;
grant execute on function public.has_permission(text), public.is_active_staff(), public.log_activity(text,text,text,jsonb),
  public.admin_update_staff(uuid, public.staff_role, public.staff_status), public.update_business_settings(jsonb) to authenticated;

drop policy if exists staff_self_or_admin_read on public.staff_members;
create policy staff_self_or_admin_read on public.staff_members for select to authenticated
  using (user_id = auth.uid() or public.has_permission('staff.view'));
drop policy if exists role_perms_staff_read on public.role_permissions;
create policy role_perms_staff_read on public.role_permissions for select to authenticated using (public.is_active_staff());
drop policy if exists settings_staff_read on public.business_settings;
create policy settings_staff_read on public.business_settings for select to authenticated using (public.has_permission('settings.view') or public.is_active_staff());
drop policy if exists audit_read on public.audit_logs;
create policy audit_read on public.audit_logs for select to authenticated using (public.has_permission('audit.view'));
-- No insert/update/delete policies: all writes go through the checked functions above.
