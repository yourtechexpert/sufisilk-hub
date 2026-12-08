# SUFISILK Business Hub

Internal staff administration app for SUFISILK (Indian premium perfumes & attars). Separate from the public storefront (https://sufisilk.com); future domain https://hub.sufisilk.com. Currency INR · Timezone Asia/Kolkata · Country India.

Stack: TanStack Start (React 19, TanStack Router/Query), Tailwind CSS v4, shadcn/ui, Supabase (existing external project `pbgenliimnwzltvdzirt`).

## Status

A consolidated Phase 5B + Phase 6 operational slice is implemented; full application and live staff acceptance remain incomplete — see `roadmap.md` and `chat.md`. The editor is connected to the approved external project; a configured browser requires staff sign-in. Setup mode remains available only when configuration is absent/invalid.
**Not production-complete.** The expanded brief is preserved in `docs/phase5a-requirements.md`; verified results and limitations are in `docs/phase5a-acceptance.md`, and connection/owner instructions in `docs/owner-guide.md`.
Initial read-only inspection found an empty database. The current GitHub storefront source has now been inspected and matched to the accessible snapshot: catalogue/CMS are static and no other business database is implemented. The same connected project now contains applied staff/permission/audit and draft catalogue/supplier/CMS/staging migrations. The existing owner was provisioned at an earlier checkpoint; live personal authentication acceptance remains pending. See `docs/migration/architecture-verification.md`. No new project or Lovable Cloud has been created. The complete latest brief is preserved in `docs/phase5b-requirements.md`; current audit/results/blockers are in `docs/phase5b-report.md`.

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
3. The existing confirmed owner has already been provisioned. Do not create a duplicate account or repeat first-owner setup. Run authenticated acceptance before operational use.
4. Disable open email sign-ups in Supabase Auth; staff are invited.
5. Catalogue reconciliation/import preparation now belongs to consolidated Phase 5B. Preserve existing IDs/slugs/content; never import unapproved commercial records or cut over the storefront without authorization.

## Shared foundations and operational boundaries

Staff and audit queries are bounded to 25 rows, remote-filtered and debounced; their live operations are unverified. Navigation/search share permission filtering, but the database must enforce authorization independently. Sessions clear cached records on account changes and recheck staff status on focus. Personal appearance/sidebar preferences are device-only, not database persistence.

CSV parsing uses Papa Parse, supports mapping and row-level validation, rejects duplicate file emails and protects downloaded cells against formula injection. Staff import validation remains a dry run. Catalogue tools now support reviewed atomic CSV/XLSX draft batches and audited CSV exports; they never approve pricing or publication. Image validators reject executable/SVG uploads and generate safe paths. Private media uploads were added at the prior checkpoint; permanent public image hosting and optimization remain incomplete.
CSV preview now supports page-bounded selection, validation of selected rows with original row numbers, and keep/discard navigation warnings. Clear preview releases the warning. No bulk staff operation is introduced.

No scheduler, worker, backups or PITR are claimed. Inspect the database plan and storage separately; database backups do not automatically recover stored media. CSV exports are not backups. Recovery requires an authorized backup, isolated rehearsal, owner approval and reviewed forward-recovery migration. Preserve existing repository connections.

## Current operational slice and checks

Private registers, purchasing receipts and stock ledger, weighted valuations, formulations/production/QC, finished stock, variation approvals, manual order fulfillment/payment records, approval notifications, real counts and filtered reports are implemented. Publication is an explicit safe projection: `GET /api/public/catalogue` reads only approved public fields and current availability, at most 25 products per page. The existing storefront is not switched to this interface.

147 automated tests pass. `scripts/test-database.sh` initializes disposable local PostgreSQL, applies all managed migrations and exercises eleven lifecycle/access/document suites plus concurrent reservation protection. Synthetic accounts/business records never enter production. Signed-out browser checks cover 17 private pages; the running public endpoint returns valid empty catalogue data and rejects invalid queries. Live authenticated CRUD/document issuance, personal auth/email and physical printing remain unverified; actual shared PDF downloading and Excel parsing were exercised in Chromium because this user-managed project cannot mint a sandbox session. Production build passes without deployment. Full lifecycle completion is not claimed; see `roadmap.md` and `docs/consolidated-operational-report.md`.

## Continuation from 183ec5e

Secure supplier requests use 256-bit fragment capabilities with hashed private storage, expiration/revocation, optional price responses and staff review. Suppliers never receive competing references. Purchasing reconciliation records returns, supplier invoices, actual payments/refunds and credits without sending money.

Opt-in lot tracking begins only at zero stock and gates production on inspected/unexpired lots. Physical counts snapshot current balances and refuse stale posting. Catalogue enrichment preserves source content; CSV/XLSX imports are bounded 50-row atomic drafts, and selection-aware taxonomy changes use revisions. Legal invoice settings contain no fabricated seller details; real details and HSN/GST are required before issued immutable invoices. Shared Unicode-aware PDFs include order/invoice barcodes, packing slips and manual-AWB labels. Customer returns/RTO and COD reconciliation are operational slices, with explicit physical receipt/inspection and actual remittance checks. Recorded finance summaries are not full profitability or statutory GST reports.

New signed-out page checks and real supplier endpoint rejection checks pass. Supplier response UI used intercepted local fixtures only. Shared browser PDF download and XLSX exact-text parsing pass. Detailed scope and unresolved work: `docs/continuation-183ec5e-report.md` and the single `roadmap.md`.

## Scripts

`bun run dev` · `bun run build` · `bun run test --maxWorkers=2` · `bash scripts/test-database.sh` (local PostgreSQL binaries required)

## Current verification checkpoint — 7 December 2026

The operational slice and isolated tests above are current. Existing owner, source reconciliation, private Media Library and initial architecture work remain preserved. No production test rows, source-product import, external message, marketplace/payment operation or deployment occurred. One security setting remains: enable leaked-password protection in Supabase Auth. Full application work and external acceptance remain on the single `roadmap.md` checklist.

## Official GST continuation from 5036a3c

The existing `document_settings` singleton is authoritative for legal seller/address/GST/signatory information and its private profile. The existing general settings page links to `/admin/business`; admin-only checked writes retain profile revisions and audit history. Invoice readers receive only an explicit legal seller projection, never PAN/bank/profile fields. The supplied certificate is in the existing private document bucket and its metadata is versioned with `not_verified` status.

Effective-dated HSN/SAC rules require accountant evidence and finance authority for approval; approved and retired content is immutable. New order/invoice writes enforce matching approved exclusive/no-cess rules. Inclusive prices, discounts, cess and nil/exempt calculation previews are exact paise arithmetic, not complete commercial tax integration. Ordinary place-of-supply confirmation is required; UTGST is projected through snapshots and reports where applicable. Suggested configurable invoice/credit numbering, amount-in-words and A4/A5/80mm/58mm/4×6 PDFs are supported. `/reports/gst` summarizes stored invoice taxes with bounded audited CSV exports, not GST filing or ITC eligibility.

147 unit/UI tests and eleven disposable SQL suites pass. Actual browser downloads at all five paper sizes and anonymous certificate/profile denial pass; signed-in live acceptance is unavailable because the external user-managed project cannot mint a sandbox session. No real invoice, tax rule, order, payment, commercial test record, deployment or storefront change was made. Future Hostinger hosting remains unconfigured; portability and required asset-serving arrangements must be checked before that separate deployment.

## Complete-application continuation from 0c8235c

The full latest specification is preserved in `docs/complete-application-requirements.md`. This continuation adds finished-inventory controls and safe inventory-only read projections; private supplier catalogue/purchase-request/support/artwork/channel-mapping/email-template registers; date-filtered real dashboard activity; reviewed CMS lifecycle/version recovery; and durable hourly internal automation. The twelve navigation groups and existing shared backend are preserved. **The entire application is still incomplete.** Requirement classifications and independent remaining work stay in `roadmap.md`.

Automation uses database `pg_cron`, once hourly (24 checks/day), a durable queue, transaction locks, dedupe keys and at most three attempts. Five fixed internal jobs generate real permission-scoped reminders or publish already reviewed Hub CMS content. No provider delivery, marketplace synchronization or backup verification is simulated. Native cron's first real run was observed at 19:00 UTC: four jobs passed, the low-stock job exposed a stored-text/numeric comparison error, both affected read/job paths were corrected and that real failure was retried successfully with retained sanitized history. Native scheduler execution is live evidence; local tests use a cron API contract stand-in, not a fake running scheduler.

Finished reconciliation additions do not invent batch provenance or verified costs. Approved work versions must return to draft before changes. Artwork approval reuses existing catalogue publication permission; tickets already closed cannot be modified. Email previews are inert plain text, and channel mappings are internal drafts, not successful connections.

Current verification details: `docs/complete-application-report.md`. Historical checkpoint counts above refer to their own milestones. No production demonstration records, commercial invoices, emails, payment/provider operations, deployment or storefront edits occurred in this continuation.

### Actual deployment requirements — not configured

This is **TanStack Start with SSR and server functions**, not a conventional static Vite SPA. `bun run build` invokes `vite build`; the current Lovable Vite configuration defaults to a Nitro/Cloudflare Worker target. Do not copy only static assets to Hostinger and assume authenticated server calls work. The Node-compatible Nitro target and start command are now verified locally; Hostinger plan compatibility, production environment and deployment rehearsal remain unverified. Vite's installed engine requirement is Node `^20.19.0 || >=22.12.0` (use a supported LTS meeting it).

Required browser values: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Authenticated server functions require `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`; supplier capability/private administration paths also require server-only `SUPABASE_SERVICE_ROLE_KEY`. Never expose the private key under `VITE_` or in Git. Preserve the approved external project. Deep-link SSR, reset URLs, cache/security headers, CDN/font portability, runtime environment, migration recovery and application rollback require deployment rehearsal and explicit approval. Database migrations are applied; source changes require the new Git checkpoint. This is not production-ready.

## Node.js production build (Hostinger-ready, not deployed)
- `npm run build:node` builds a standalone Node.js server into `.output-node/` (preset `node-server`); `npm run start:node` runs it (`PORT`, `HOST` env vars). Requires Node `^20.19.0 || >=22.12.0` and the same `VITE_SUPABASE_*` / server env vars as the preview.
- Inside the Lovable sandbox the build tooling always pins the Workers target, so the Node output is produced only in an outside environment (GitHub CI / Hostinger). Verified 2026-12-08 outside sandbox settings: build succeeded and `/login` returned 200 with the Hub title.
- Default `npm run build` (Workers/Lovable preview) is unchanged.


## Complete-all-remaining continuation — 8 December 2026
The latest brief is preserved verbatim in `docs/complete-all-remaining-requirements.md`. The complete static navigation has 100 entries: 76 concrete links to 59 distinct Hub pages and 24 visible unfinished entries; 69 file-route registrations include public pages, three APIs, the layout and shared availability route. Concrete pages remain workflow slices, not complete module acceptance.

The three confirmed manufacturing placeholders now provide authoritative fragrance/packaging records, warehouse stock, supplier quotes/purchases, lot QC and recipe connections; materials gained internal codes and supplier/compatibility/product references. Cost estimates use current warehouse moving weighted-average values, and saved batches retain actual material-cost snapshots. QC accepted output, rejected quantity and per-sellable-unit costing now agree with finished-stock movements. No weight-volume conversion is invented.

Orders select approved channel quantity tiers and preserve price/tax provenance. Sales/product/customer/channel/current-inventory reports read real records with exact decimal monetary text and audited page CSV export. Genuine duplicate catalogue/CMS/inventory entries use existing working pages; old `/m/` destinations permanently redirect. The public content contract `/api/public/content?key=&page=0` exposes only reviewed, published, visible text/display metadata, with no draft/source/approval information; the storefront remains untouched.

Run `bun scripts/audit-navigation.ts --save` for the quantified navigation audit, or `--strict` to intentionally fail when unfinished entries remain. Latest verification and limitations are in `docs/complete-all-remaining-report.md`. Both Workers and Node build targets are retained; nothing is deployed.
