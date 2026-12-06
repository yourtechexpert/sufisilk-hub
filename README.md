# SUFISILK Business Hub

Internal staff administration app for SUFISILK (Indian premium perfumes & attars). Separate from the public storefront (https://sufisilk.com); future domain https://hub.sufisilk.com. Currency INR · Timezone Asia/Kolkata · Country India.

Stack: TanStack Start (React 19, TanStack Router/Query), Tailwind CSS v4, shadcn/ui, Supabase (existing external project `pbgenliimnwzltvdzirt`).

## Status

Phase 5A (foundation) — see `roadmap.md` and `chat.md`. The app runs in **setup mode** until the Supabase project is connected.
**Not production-complete.** The expanded brief is preserved in `docs/phase5a-requirements.md`; verified results and limitations are in `docs/phase5a-acceptance.md`, and connection/owner instructions in `docs/owner-guide.md`.
External Connect is currently disabled while the owner configures workspace authorization. All migrations remain pending; no new project or Lovable Cloud has been created. Technical boundaries and future storage/job handoff are in `docs/foundation-architecture.md`.

## Structure

- `src/routes/_hub.tsx` — protected admin layout (session + active staff required once connected)
- `src/routes/_hub/*` — dashboard, activity, notifications, settings, admin/staff, admin/roles, `m/$section/$page` (future-module placeholder)
- `src/routes/_hub/admin/{integrations,health,security,backup,imports}.tsx` — honest infrastructure status and local CSV dry-run tools
- `src/routes/_hub/profile.tsx` — read-only staff details, device appearance, prepared password change
- `src/components/hub/DataTable.tsx` — shared bounded/paginated table with column visibility
- `src/components/hub/UnsavedChangesDialog.tsx` — local file-work navigation and unload protection
- `src/components/hub/CurrencyInput.tsx`, `src/lib/money.ts` — tested reusable exact INR/paise input and formatting, not commercial operations
- `src/lib/import-export.ts`, `file-validation.ts`, `connection-config.ts` — CSV preflight, upload preflight, approved-project validation
- `src/routes/login|forgot-password|reset-password.tsx` — staff auth (no public registration)
- `src/lib/nav.ts` — full module map; items without `to` are future modules
- `src/lib/permissions.ts` — roles/permissions (UI mirror of the DB seed)
- `src/lib/supabase.ts` — browser client, publishable key only
- `database/migrations/` — version-controlled SQL (draft until applied)

## Configuration

Browser env (publishable values only): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Never commit service-role keys or database passwords.
See `.env.example`. Configuration is validated against the approved project; it is never presented as proof of connection. Root redirects to `/login`; the explicit setup preview is not a production privacy boundary. Do not publish until operational authentication and RLS have passed acceptance.

## Database architecture

Original **unapplied draft** tables: `staff_members` (user ↔ role + status), `role_permissions`, `business_settings` (single row), `audit_logs`.
Enums: `staff_role`, `staff_status`.
The draft prepares `has_permission()`, `is_active_staff()`, RLS and checked write functions; none is verified live. **Do not apply it unchanged:** separate role assignments from editable profiles, replace email-trigger owner promotion with controlled authorized provisioning, add explicit service-role grants, serialize last-owner protection, narrow private settings access, and restrict/sanitize audit details. Live schema inspection must precede changes.
Owner: `sarfrazfarooqui777@gmail.com` requires a controlled administrative invitation/setup and verified email ownership. No password is hardcoded. MFA enforcement and inactivity timeout are not operational; their switches are unavailable pending safe implementation.

## Migration strategy

1. Connect the existing Supabase project (Lovable → Settings → External Supabase → Connect).
2. Inspect the live schema (the storefront already uses it). Reuse suitable existing tables; never duplicate.
3. Adapt `database/migrations/20261206000000_phase5a_foundation.sql`, review, then apply. Every migration is additive and idempotent (`if not exists`, `on conflict do nothing`).
4. Disable open email sign-ups in Supabase Auth; staff are invited.
5. Storefront catalog is NOT imported in 5A (Phase 5C).

## Shared foundations and operational boundaries

Staff and audit queries are bounded to 25 rows, remote-filtered and debounced; their live operations are unverified. Navigation/search share permission filtering, but the database must enforce authorization independently. Sessions clear cached records on account changes and recheck staff status on focus. Personal appearance/sidebar preferences are device-only, not database persistence.

CSV parsing uses Papa Parse, supports mapping and row-level validation, rejects duplicate file emails and protects downloaded cells against formula injection. This is a local dry run: no imports, invitations or business exports are performed. Image validators reject executable/SVG uploads and generate safe paths; upload/storage and image optimization are not active.
CSV preview now supports page-bounded selection, validation of selected rows with original row numbers, and keep/discard navigation warnings. Clear preview releases the warning. No bulk staff operation is introduced.

No scheduler, worker, backups or PITR are claimed. Inspect the database plan and storage separately; database backups do not automatically recover stored media. CSV exports are not backups. Recovery requires an authorized backup, isolated rehearsal, owner approval and reviewed forward-recovery migration. Preserve existing repository connections.

## Checks

37 automated tests pass (original eight preserved). The latest browser run passed CSV selection, pagination, keyboard validation, keep/discard navigation, and clear-preview workflows; 36 page/width checks plus 12 text-enlargement checks found no whole-page overflow, with zero page errors. Earlier 108 checks and the 54-dependency vulnerability scan are recorded in the acceptance report, not rerun claims. Live auth, database permission tests, storage, security advisors and owner access remain blocked. No performance scores or full WCAG compliance are claimed.

## Scripts

`bun run dev` · `bun run build` · `bunx vitest run`
