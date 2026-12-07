# SUFISILK Business Hub

Internal staff administration app for SUFISILK (Indian premium perfumes & attars). Separate from the public storefront (https://sufisilk.com); future domain https://hub.sufisilk.com. Currency INR · Timezone Asia/Kolkata · Country India.

Stack: TanStack Start (React 19, TanStack Router/Query), Tailwind CSS v4, shadcn/ui, Supabase (existing external project `pbgenliimnwzltvdzirt`).

## Status

Phase 5B independent preparation is underway; Phase 5A live acceptance remains incomplete — see `roadmap.md` and `chat.md`. The editor is connected to the approved external project; a configured browser requires staff sign-in. Setup mode remains available only when configuration is absent/invalid.
**Not production-complete.** The expanded brief is preserved in `docs/phase5a-requirements.md`; verified results and limitations are in `docs/phase5a-acceptance.md`, and connection/owner instructions in `docs/owner-guide.md`.
Initial read-only inspection found an empty database. The current GitHub storefront source has now been inspected and matched to the accessible snapshot: catalogue/CMS are static and no other business database is implemented. The same connected project now contains applied staff/permission/audit and draft catalogue/supplier/CMS/staging migrations. No verified owner account exists yet; authenticated acceptance and complete Phase 5B remain pending. See `docs/migration/architecture-verification.md`. No new project or Lovable Cloud has been created. The complete latest brief is preserved in `docs/phase5b-requirements.md`; current audit/results/blockers are in `docs/phase5b-report.md`.

## Structure

- `src/routes/_hub.tsx` — protected admin layout (session + active staff required once connected)
- `src/routes/_hub/*` — dashboard, activity, notifications, settings, admin/staff, admin/roles, `m/$section/$page` (future-module placeholder)
- `src/routes/_hub/admin/{integrations,health,security,backup,imports}.tsx` — honest infrastructure status and local CSV dry-run tools
- `src/routes/_hub/profile.tsx` — read-only staff details, device appearance, prepared password change
- `src/components/hub/DataTable.tsx` — shared bounded/paginated table with column visibility
- `src/components/hub/UnsavedChangesDialog.tsx` — local file-work navigation and unload protection
- `src/components/hub/CurrencyInput.tsx`, `src/lib/money.ts` — tested reusable exact INR/paise input and formatting, not commercial operations
- `src/routes/_hub/inventory/printing.tsx`, `BarcodePrinting.tsx` — gated manual internal Code 128 SVG/print utility, no record assignment or database lookup
- `src/lib/barcodes.ts`, `material-quantity.ts`, `storefront-contract.ts` — GTIN validation, exact material conversion/costing and explicit safe public-product projections; no deployed public endpoint
- `src/lib/import-export.ts`, `file-validation.ts`, `connection-config.ts` — CSV preflight, upload preflight, approved-project validation
- `src/routes/login|forgot-password|reset-password.tsx` — staff auth (no public registration)
- `src/lib/nav.ts` — full module map; items without `to` are future modules
- `src/lib/permissions.ts` — roles/permissions (UI mirror of the DB seed)
- `src/lib/supabase.ts` — browser client, publishable key only
- `database/migrations/` — historical unapplied draft; do not run
- `supabase/migrations/` — authoritative tool-managed applied migration history
- `src/lib/core-records.functions.ts`, `CoreRecordsPage.tsx` — checked, paginated product/supplier/CMS draft records
- `docs/migration/` — complete GitHub-matched source, reconciliation and architecture verification

## Configuration

Browser env (publishable values only): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Never commit service-role keys or database passwords.
See `.env.example`. Configuration is validated against the approved project; it is never presented as proof of connection. Root redirects to `/login`; the explicit setup preview is not a production privacy boundary. Do not publish until operational authentication and RLS have passed acceptance.

## Database architecture

Original **unapplied draft** tables: `staff_members` (user ↔ role + status), `role_permissions`, `business_settings` (single row), `audit_logs`.
Enums: `staff_role`, `staff_status`.
The draft prepares `has_permission()`, `is_active_staff()`, RLS and checked write functions; that draft remains historical. Reviewed replacements are applied in `supabase/migrations/`; live staff execution is not verified. **Do not apply it unchanged:** separate role assignments from editable profiles, replace email-trigger owner promotion with controlled authorized provisioning, add explicit service-role grants, serialize last-owner protection, narrow private settings access, and restrict/sanitize audit details. Live schema inspection must precede changes.
Owner: `sarfrazfarooqui777@gmail.com` requires a controlled administrative invitation/setup and verified email ownership. No password is hardcoded. MFA enforcement and inactivity timeout are not operational; their switches are unavailable pending safe implementation.

## Migration strategy

1. Existing project connection and storefront architecture inspection are verified; storefront currently reads static data.
2. Applied migrations separate profiles/role assignments, deny anonymous private-table access and enforce checked writes. Never apply the original historical draft.
3. Invite/verify the intended owner through Supabase administration, then provision through the restricted service-only owner action. Run authenticated acceptance before operational use.
4. Disable open email sign-ups in Supabase Auth; staff are invited.
5. Catalogue reconciliation/import preparation now belongs to consolidated Phase 5B. Preserve existing IDs/slugs/content; never import unapproved commercial records or cut over the storefront without authorization.

## Shared foundations and operational boundaries

Staff and audit queries are bounded to 25 rows, remote-filtered and debounced; their live operations are unverified. Navigation/search share permission filtering, but the database must enforce authorization independently. Sessions clear cached records on account changes and recheck staff status on focus. Personal appearance/sidebar preferences are device-only, not database persistence.

CSV parsing uses Papa Parse, supports mapping and row-level validation, rejects duplicate file emails and protects downloaded cells against formula injection. This is a local dry run: no imports, invitations or business exports are performed. Image validators reject executable/SVG uploads and generate safe paths; upload/storage and image optimization are not active.
CSV preview now supports page-bounded selection, validation of selected rows with original row numbers, and keep/discard navigation warnings. Clear preview releases the warning. No bulk staff operation is introduced.

No scheduler, worker, backups or PITR are claimed. Inspect the database plan and storage separately; database backups do not automatically recover stored media. CSV exports are not backups. Recovery requires an authorized backup, isolated rehearsal, owner approval and reviewed forward-recovery migration. Preserve existing repository connections.

## Checks

50 automated tests pass, preserving all previous 37. New tests cover actual Code 128 generation/print invocation, stale-label invalidation, print bounds, GTIN checksums, density-dependent material conversions, integer costing and exclusion of private/unpublished catalogue data. The current browser check covers nine widths (320–1920px), sign-in redirects from dashboard/printing, no whole-page overflow and zero console/page errors. An independently rendered SVG decoded as the expected Code 128 identifier; physical print/scanner acceptance and the authenticated printing page remain unverified. Earlier CSV/width/accessibility checks and dependency scan remain historical, not rerun claims. Live auth, database permissions, storage and business operations are blocked; no performance scores or full WCAG claim.

## Scripts

`bun run dev` · `bun run build` · `bunx vitest run`

## Current verification checkpoint — 7 December 2026

Current tests and 22 live anonymous-access checks pass; signed-out browser redirects verified. No verified owner account or authenticated business save tested. Full source preserved without importing business records. Staff invitations are implemented but no invitation was sent this turn. Full Phase 5B remains incomplete; see `roadmap.md` and the current report.
