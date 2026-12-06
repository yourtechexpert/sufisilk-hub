# SUFISILK Business Hub

Internal staff administration app for SUFISILK (Indian premium perfumes & attars). Separate from the public storefront (https://sufisilk.com); future domain https://hub.sufisilk.com. Currency INR · Timezone Asia/Kolkata · Country India.

Stack: TanStack Start (React 19, TanStack Router/Query), Tailwind CSS v4, shadcn/ui, Supabase (existing external project `pbgenliimnwzltvdzirt`).

## Status
Phase 5A (foundation) — see `roadmap.md` and `chat.md`. The app runs in **setup mode** until the Supabase project is connected.

## Structure
- `src/routes/_hub.tsx` — protected admin layout (session + active staff required once connected)
- `src/routes/_hub/*` — dashboard, activity, notifications, settings, admin/staff, admin/roles, `m/$section/$page` (future-module placeholder)
- `src/routes/login|forgot-password|reset-password.tsx` — staff auth (no public registration)
- `src/lib/nav.ts` — full module map; items without `to` are future modules
- `src/lib/permissions.ts` — roles/permissions (UI mirror of the DB seed)
- `src/lib/supabase.ts` — browser client, publishable key only
- `database/migrations/` — version-controlled SQL (draft until applied)

## Configuration
Browser env (publishable values only): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Never commit service-role keys or database passwords.

## Database architecture
Tables: `staff_members` (user ↔ role + status), `role_permissions`, `business_settings` (single row), `audit_logs`.
Enums: `staff_role`, `staff_status`.
Authorization lives in the database: `has_permission()`, `is_active_staff()` (security definer). RLS is enabled on every table; clients get SELECT only through policies, and all writes go through checked functions (`admin_update_staff`, `update_business_settings`, `log_activity`) that verify permissions and write the audit log.
Owner: `sarfrazfarooqui777@gmail.com` becomes Super Admin only after their email is verified (trigger on `auth.users`). No password is hardcoded; nobody else gets privileges automatically.

## Migration strategy
1. Connect the existing Supabase project (Lovable → Settings → External Supabase → Connect).
2. Inspect the live schema (the storefront already uses it). Reuse suitable existing tables; never duplicate.
3. Adapt `database/migrations/20261206000000_phase5a_foundation.sql`, review, then apply. Every migration is additive and idempotent (`if not exists`, `on conflict do nothing`).
4. Disable open email sign-ups in Supabase Auth; staff are invited.
5. Storefront catalog is NOT imported in 5A (Phase 5C).

## Scripts
`bun run dev` · `bun run build` · `bunx vitest run`
