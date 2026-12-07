# Phase 5B development report — 2026-12-07

## Overall result

**Phase 5B is not complete.** Independent barcode/printing and domain-contract preparation is implemented/tested. No live business workflow or production acceptance is claimed. The complete brief is preserved verbatim in `phase5b-requirements.md`.

## Existing implementation audit

| Area | Actual state |
| --- | --- |
| Application/router/design | Existing TanStack Start app, 12 sidebar groups, shared shadcn controls, existing plum/gold branding preserved |
| Authentication | Password/recovery/change-password interfaces exist; session and active-staff gate exists; live staff login, provisioning, suspension, recovery and MFA not verified |
| Roles | Existing nine-role/27-permission UI mirror retained; requested 14 roles/custom permissions/server enforcement not implemented live |
| Staff/settings/audit | Bounded queries and checked-write call sites exist, but their expected tables/RPCs are absent in the inspected database |
| CSV/files | Local CSV validation/selection/unsaved warnings and upload preflight exist; not audited business imports or storage security |
| Search/notifications | Permission-filtered page discovery works; business-record search and persistent notifications are not connected |
| Dashboard | Honest empty states, no fabricated totals; no database aggregates are connected |
| Core modules | Products, suppliers, procurement, materials, inventory, production, costing, CMS/media/SEO remain unavailable as live operations |
| Storefront/marketplaces | No live change, cutover, external API connection or synchronization |

## Database verification

- Approved external ref: `pbgenliimnwzltvdzirt`; browser URL matches its HTTPS Supabase origin and the key format is browser-safe publishable.
- Read-only SQL succeeded. Public business tables: **0**; public table grants: **0**; public RLS policies: **0**; storage buckets: **0**. Only public function returned: `rls_auto_enable()`.
- This verifies editor-side read-only access, **not** browser-authenticated business access, configured sign-up restrictions or database security acceptance.
- Generated database types expose no public tables/functions. They were not hand-edited.
- No tables, migrations, policies, RPCs, storage buckets, business records or auth settings were created/changed.
- Original draft foundation migration remains unapplied and unsafe to execute unchanged. A blank database is unexpected for the stated shared storefront baseline; a confirmation question is open before any migration.
- Recovery checkpoint: existing Git parent `1511cfa` (`Work in progress`). Current request is saved in the commit titled `Prepare Phase 5B barcode tools and fix configuration hydration`; use `git log -1` for its final hash. No existing repository connection/history was replaced.

## Implemented independent work

### Barcode and print preparation

- New gated route `/inventory/printing`, under the existing Inventory group, reusing AccessGate, Button, Input, Label, Select, PageHeader and EmptyState.
- Real Code 128 generation through the browser-specific `bwip-js` entry, lazily loaded on submission. Existing supplied codes are preserved; nothing is automatically assigned or claimed unique.
- Manual/scanner-keyboard identifier input, optional label name, millimetre dimensions, copy count, custom thermal/A4/A5/4×6 paper selection, SVG download and browser print/Save as PDF invocation.
- Output invalidates on changes; generation disables inputs to prevent stale async results. Size checks preserve a minimum digital module size. Print-only output excludes navigation only when a prepared label is present.
- GTIN checksum validation does not allocate GS1 identifiers. No official registration claim, camera scanning, database lookup, bulk record assignment, artwork transformation or silent thermal integration.
- Independent component tests generated actual SVG and invoked printing; an independently browser-rendered generated SVG decoded digitally as `SS-PER-001-050` / Code 128.
- **Not verified:** authenticated page layout/end-to-end use, actual PDF pagination, physical label dimensions, paper feed, printer output or hardware-scanner readability. Browser print remains an interactive dialog, not silent printing.

### Exact material quantities and cost preparation

- Mass (kg/g), volume (l/ml), piece/pack/box conversions use exact bigint fractions.
- Mass↔volume conversion requires positive material-specific density in g/ml; pack/box conversion requires positive whole-piece contents. No kg=l assumption.
- Quantity pricing and batch-cost summation require safe nonnegative integer minor units; rounding is half-up at the monetary output boundary and overflow is rejected.
- These are tested reusable calculation primitives, not database-connected supplier pricing, formulations, historical batch costing, tax calculation, stock valuation or a completed cost calculator.

### Safe public catalogue contract

- Zod-validated explicit product/variation allowlist; excludes unpublished/archived products and inactive variations.
- Unknown supplier, sourcing and manufacturing fields are stripped, not spread into public objects. Prices are integer minor units; media URLs require HTTPS.
- No endpoint/public policy was deployed. Public reads still require reviewed DB publication policies, ownership/hidden-row access and explicit CMS/media contracts.

### Actual error and presentation corrections

- Reported `src/pages/NotFound.tsx` does not exist. The current `clsx` import is typed/nonnullable; added a passing null-input merger regression rather than inventing a nonexistent file.
- Actual telemetry showed SSR/browser configuration text mismatch. Auth now exposes connection-dependent presentation after hydration and uses a stable loading state; banner/integration text has a stable first render.
- Current browser checks show no console/page/hydration errors on tested signed-out paths. This does not verify a signed-in state.
- Removed obsolete visible phase badges/references; updated internal roadmap classifications without presenting unavailable modules as functional.

## Verification

- All **50 tests passed**, preserving the previous 37. Targeted barcode/core retest: 13/13 passed after using the browser-specific barcode package export.
- Latest automatic compilation report: **build OK**. No manual production build was run; production runtime/performance remain unverified.
- Browser checks: widths 320, 360, 390, 768, 890, 1024, 1280, 1440 and 1920px; dashboard and printing redirect to `/login`; no whole-page overflow or console/page errors. Screenshot reviewed at the user's 890×674 viewport.
- The external-project session helper cannot mint a staff session for this user-managed Supabase project; no credentials were requested or created. Signed-in workflows were not tested.
- Full WCAG/manual assistive-technology, light/dark print-page acceptance, security/dependency rescan, inventory concurrency/idempotency, real DB RLS, migration, supplier purchasing, production, CMS/storage/public endpoint tests were **not** run or claimed.

## Required next steps and blockers

1. **Owner confirmation:** verify that the empty `pbgenliimnwzltvdzirt` project is the intended authoritative shared storefront database. If not, connect the correct existing project through Project Settings; never create a replacement.
2. **Reviewed foundation:** after confirmation, reconcile the unapplied draft into additive migrations with explicit grants and RLS; separate editable staff profiles and role assignments, implement requested roles/custom grants, checked audited RPCs, controlled verified-owner provisioning and serialized last-active-owner protection. No public setup route or email-only privilege grant.
3. **Authorized test environment/account:** identify an isolated approved development/staging scope and provision verified staff through the reviewed administration flow; disable public staff sign-ups and verify recovery/MFA/session policies. No production demo rows.
4. **Core operations in sequence:** product/variation and catalogue reconciliation → suppliers/quotations/purchasing → materials/formulations/BOM/production → transactional append-only inventory → authorized record barcode/printing → CMS/private/public media → dashboard/search/notifications → reviewed public storefront contracts.
5. Stock reservation/receipt/consumption/transfer must be atomic, audited and idempotent; use stable operation IDs, ledger-backed balances, transactional locking, nonnegative stock by default and version-locked completed batches. These contracts are requirements, **not implemented RPCs**.
6. Protect supplier quote links with scoped hashed capabilities/expiry/revocation; private formulation/documents remain staff-authorized. Do not expose other suppliers' prices, raw internal rows or service credentials.
7. Obtain authorized storefront repository/staging access and approved source catalogue/artwork before reconciliation or staging integration; preserve IDs/slugs/approved content and prohibit production cutover without approval.
8. Run all **32 mandatory business workflow steps** from the brief on isolated database-backed data. Every step remains unverified: staff provisioning/permissions, supplier/material/pricing/PO/receipt, perfume sizes/SKUs/formulation/BOM/batch/reservation/consumption/QC/approval/stock transfer, cost calculation, record label/scanner, photography/publication/CMS/public data privacy/dashboard/audit. Independent helper tests do not substitute for this workflow.
9. Complete migration/RLS/auth/concurrency/idempotency/print/response/security acceptance, then request Phase 5B review. **Phase 6 has not started.**

## Files and documentation

New: barcode printing component/route; barcode, material quantity and public projection helpers; two test files; verbatim requirements and this report. Updated: auth/loading layout, state banner, navigation/sidebar/header, dashboard/integrations/unavailable-page presentation, print CSS, package/lockfile and automatically regenerated route tree. `chat.md`, `roadmap.md`, `README.md` and `AGENTS.md` are current. No original user brief was shortened.