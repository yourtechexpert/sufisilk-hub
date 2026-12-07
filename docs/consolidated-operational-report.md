# Consolidated operational checkpoint

## Status

Substantial operational slice implemented; **the full remaining application is not complete**. The latest full brief is preserved without shortening in `docs/complete-remaining-requirements.md`. `roadmap.md` is the single continuation checklist and separates unfinished implementation from external blockers.

## Added workflows

- Customer, warehouse, expense and supplier quotation registers with revision-checked audited saves.
- Same-material supplier comparison, exact paise arithmetic, minimum-order checks and valid-quotation filtering; supplier identities remain separate from commercial product names.
- Purchase orders: draft, approve, cancel, partial/full receipt. Receipts and purchase creation use retry keys; stock and ledger updates are atomic.
- Raw material inventory: warehouse balances, signed adjustments, conserving transfers and private weighted-value tracking. Uncosted opening adjustments remain explicitly unknown; production refuses to invent their costs.
- Variations: mandatory sizes, unique internal barcode/SKU, exact price/MRP/weight entry, separate approval. Catalogue/recipe traceability prevents unsafe type/size changes.
- Manufacturing: recipes/BOM per finished unit, immutable start snapshot, material consumption, weighted material costs plus entered additional costs, mixing → maturation → filling → packaging → quality, approval/rejection. Only approved output adds finished stock.
- Manual sales: explicit GST rate inputs, approved price snapshots, stock reservations, confirmation, unit-by-unit barcode picking/packing, recorded external receipts/refunds, cancellation/release, manually selected courier/AWB/HTTPS tracking and delivery status. No gateway charge/refund or marketplace import is simulated.
- Overview: actual authorized totals, persistent approval notices, per-user read status.
- Reports: bounded operational records with inclusive India-time creation-date filters and audited, formula-safe page CSV preparation/download controls. Monetary export columns are integer paise.
- Website interface: deliberate catalogue publish/withdraw using permanent public HTTPS image links and approved variations. Safe public read projects only approved fields and current availability. No storefront files or cutover changed.
- Security: privileged RLS event-trigger function no longer executable by visitors/staff. Public reads are intentionally limited to the safe catalogue RPC; private tables remain inaccessible anonymously.

## Verification

- 98 automated tests pass, including two isolated barcode-fulfillment UI interactions.
- Disposable local PostgreSQL applies the complete managed migration chain and runs purchasing/inventory, manufacturing, sales, access/events and publication suites. A concurrent two-order test proves only one can reserve the last unit.
- These tests cover atomic rollback, retry-key payload rejection, receipt/production/payment retry behavior, nonnegative stock, transfer conservation, weighted costs, QC gating, explicit taxes, no overselling, barcode match requirements, dispatch/payment gates, cancellation/manual refund records, notice reads, report authorization and public-field/withdrawal safeguards.
- 17 signed-out private-page redirects pass in Chromium. Running public catalogue read and invalid-query rejection pass. No browser page/console errors occurred in these checks.
- Latest platform compilation: build OK. No compiler suppression or fabricated `handleClose` implementation was added; that identifier is absent from the reported utility.
- All test business/auth data is disposable and local. No production catalogue rows were automatically imported or published.

## Not verified / unfinished

Live authenticated staff flows, actual downloads, file operations, personal auth/recovery/MFA, physical printer/scanner and external-provider workflows remain unverified. User-managed Supabase cannot mint a sandbox session; no password was requested.

The entire requested lifecycle is **not** verified: secure supplier links, supplier invoice/payment operations, raw-material lots/stock counts/complete traceability, full catalogue enrichment/import/export, GST-compliant document configuration and PDFs, packing slips/shipping labels/manifests, returns/COD, channel profitability/settlements, rich CMS/SEO/artwork, coupons/loyalty/cart campaigns, marketplace integrations and administration expansion are still incomplete. These are implementation tasks, not all external blockers.

## External dependencies

- Supabase Auth leaked-password protection remains disabled. Change that Auth setting and verify recovery redirect URLs; available tools do not change this user-managed Auth configuration.
- Private Media Library temporary URLs are not permanent public product images. The workspace public-bucket restriction remains; use real permanent public image links or authorize appropriate public hosting.
- Available workspace connections: Brevo, GitHub and Search Console, all unlinked to this app. No payment/marketplace connection was listed. Brevo is available for later authorized campaign linkage; no campaign was sent.
- Production deployment and storefront consumer cutover require approval; neither occurred.

## Continuation

Resume from the unfinished independent-work section of `roadmap.md`. Do not recreate the database, owner or app, do not re-audit the established storefront architecture without a specific issue, and do not wait for personal login tests before unrelated work.
