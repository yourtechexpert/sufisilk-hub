# SUFISILK Business Hub — Roadmap

## Current cycle — consolidated remaining Phase 5B + Phase 6

### Completed operational slice (not complete modules)
- [x] Preserve latest full brief and superseding execution/business requirements
- [x] Shared customer, warehouse, supplier quotation and expense registers; protected saves and revision checks
- [x] Same-material supplier comparison with minimum quantities, expiry and exact paise totals
- [x] Purchase drafts, approvals, partial/full goods receipts and retry protection
- [x] Raw stock balances, immutable movements, transfers/adjustments and protected weighted valuations
- [x] Variation sizes, SKUs, unique internal barcodes, prices and explicit approval
- [x] Formulation/BOM snapshots, atomic consumption, production stages, QC and finished stock
- [x] Manual orders, exact tax calculations, reservations, barcode picking/packing, recorded payments/refunds, manual dispatch/delivery and cancellation
- [x] Real authorized dashboard counts, persistent approval notifications/read status and filtered operational reports with audited page CSV export
- [x] Explicit public catalogue projection, reviewed publish/withdraw controls, live-availability read interface; no storefront cutover
- [x] Revoke anonymous/staff access to privileged RLS event-trigger function
- [x] Expiring/revocable supplier capabilities, optional responses, staff price review and immutable quotation revision history
- [x] Purchase returns with available-stock removal, supplier invoice totals, manual credits/payments/refunds and outstanding-balance checks
- [x] Opt-in supplier lots, quarantine/expiry gates, warehouse lot transfers and production-consumption provenance; physical count snapshots and stale-count rejection
- [x] Draft enrichment (taxonomy, ingredients, HSN/GST, permanent images, SEO), selected-page bulk taxonomy edits, CSV/XLSX batch imports and audited CSV exports, duplication/archive controls
- [x] Real legal-invoice settings, financial-year numbering, immutable GST invoice snapshots and bounded accounting credits; downloadable full-text PDFs, order/invoice barcodes, packing slips and real-AWB shipping labels
- [x] Customer returns/RTO with barcode receipt, inspection-only restock and bounded manual refund entitlement; actual COD remittance/fee reconciliation
- [x] Recorded finance/channel-value and invoice-tax summaries (explicitly not full profitability or statutory filing)
- [x] 147 automated tests, eleven disposable SQL lifecycle suites and concurrent reservation test; eight new signed-out page checks, supplier endpoint privacy/body checks, supplier response UI, actual PDF download and browser XLSX parsing
- [x] Production build passes; no deployment

### Unfinished independent implementation — resume here, not an external blocker
- [ ] Full supplier catalogues/grade/sample/lead-time/payment-term/document fields, purchase requests and receipt-quality approval workflows
- [ ] Historical-stock lot onboarding, warehouse/bin locations, finished transfers/adjustments/counts, explicit wastage reasons and complete end-to-end valuation reports
- [ ] Dedicated taxonomy management, channel prices, gift-set composition, Media Library assignment, variation/bundle bulk import/export and original-storefront source import execution
- [ ] Statutory GST credit-note tax allocations, place-of-supply/reverse-charge edge cases, digital signature/e-invoice integration, handover manifests and printer-specific physical acceptance
- [ ] Channel-specific costs/profitability, marketplace settlements, input GST/credit-adjusted filing reports, historical cash-flow and complete analytical exports
- [ ] CMS/homepage/navigation/journal/SEO/artwork and storefront consumer integration
- [ ] Coupons, promotions, segmentation, loyalty, carts and email campaign management
- [ ] Marketplace mappings/synchronization/imports/reconciliation and courier adapter interfaces
- [ ] Administration expansion: custom roles, numbering/SKU/printing/email configuration, MFA and inactivity enforcement

### External/acceptance blockers
- [x] GST certificate received; exact official seller/address/GST fields imported, signatory confirmed in latest brief; no production invoices issued
- [x] Centralized official legal/GST/address/signatory profile, private fields and revision history; existing GST certificate stored privately and unverified
- [x] Effective-dated HSN/SAC rules, accountant approval references, GSTIN checksums, exact inclusive/exclusive/cess/nil/exempt/CGST/SGST/IGST/UTGST preview; new orders/invoices require approved exclusive/no-cess rules
- [x] Suggested financial-year invoice/credit patterns with sequence and length guards, saved tax-rule provenance, amount-in-words, A4/A5/80mm/58mm/4×6 PDF output; immutable historical snapshots verified
- [x] Bounded date/channel/warehouse GST preparation summaries by B2B/B2C, HSN and rate with audited CSV export; never filed-return claims
- [ ] Full inclusive/cess/discount/shipping commercial integration, statutory exceptions/credits/debits, purchase ITC/GSTR-2B/TCS/TDS, e-invoice/e-way-bill records/adapters, branded/logo templates, bulk/email output, renewal automation and remaining compliance document workflows
- [ ] Authenticated browser acceptance and personal recovery/sign-out: user-managed Supabase cannot mint a sandbox session; no credentials requested
- [ ] Enable leaked-password protection in Supabase Auth and verify required recovery URLs; cannot change through available tools
- [ ] Media Library permanent public images: workspace public-bucket restriction remains; public catalogue requires real permanent public image links
- [ ] Payment/marketplace integration connections and authorization: no matching connection appeared in available workspace connections
- [ ] Brevo campaign execution: an accessible Brevo connection exists but is not linked to this app; no campaigns/messages sent
- [ ] Production deployment and storefront cutover: require approval; neither performed
- [ ] Full end-to-end commercial lifecycle/physical printer/scanner/email/provider acceptance remains unverified

## Phase 5A — Foundation, authentication, permissions, database infrastructure

- [x] Independent continuation: reusable bulk selection and selected CSV validation, exact INR minor-unit primitives, unsaved-file protection, keyboard/text-enlargement checks and technical handoff documentation
- [x] External project is now connected to the editor; read-only schema inspection succeeded on 2026-12-07 (no business tables). Historical initial inspection; centralized migrations are now applied, but authenticated acceptance remains pending
- [ ] Remaining acceptance: production performance, manual contrast/assistive-technology checks and live authenticated flows — stable production configuration and authorized accounts are not yet available
- [x] Independent expanded foundation: configuration validation, shared table, local CSV dry run, upload preflight, honest status pages, device appearance/sidebar, navigation filters, regression and representative width checks
- [ ] Database-dependent expansion: granular/custom roles, invitations, MFA, persistent profile/preferences/notifications, media storage, audited imports/exports, feature management, jobs — pending owner access and further implementation
- [x] Consolidated implementation/acceptance report and owner guide — explicitly incomplete production acceptance
- [x] App structure, routing, admin layout, collapsible sidebar, header, breadcrumbs, global search, notification center, profile menu
- [x] Light/dark mode, responsive layout, reusable components, loading/empty/error states
- [x] Full module navigation; future modules clearly marked "not yet available"
- [x] Staff login, logout, forgot password, password reset screens; protected routes; staff account status gate
- [x] Required 14 staff roles plus legacy Content Manager, granular DB permission response + matrix; tests
- [x] Honest dashboard (no fabricated data), system settings, activity log, staff management screens
- [x] Draft foundation migration with RLS, grants, checked write functions, owner provisioning
- [x] Existing Supabase project `pbgenliimnwzltvdzirt` connected to the editor and inspected read-only
- [ ] Verify public sign-up settings and run authenticated security acceptance — initial owner was provisioned at an earlier checkpoint; personal tests remain pending
- [x] Reconcile original draft into applied migrations: separate roles, controlled owner provisioning, serialized last-owner protection, grants/private settings/audited RPCs; live owner concurrency testing pending
- [ ] Full live acceptance, storage/jobs, benchmarks and manual accessibility verification — blocked by functional database-backed implementation
- [ ] Owner review of live foundation and subsequent Phase 5B acceptance — latest brief authorizes independent Phase 5B work now

## Phase 5B — Consolidated scope

Authentication/administration, product catalogue and existing catalogue reconciliation, suppliers/quotations/purchasing, raw materials/formulations/production/costing, inventory/warehouses, barcodes/printing, CMS/media/SEO, dashboard/search/notifications and secure storefront integration contracts. Live operations and the 32-step acceptance workflow are not complete.

## Phase 6

Authorized together with Phase 5B by the Complete Remaining brief. See consolidated checklist above.

## Phase 7

Security, testing and production launch. Security remains mandatory in every earlier phase.

## Later pre-launch stages

Final products, photography, packaging, pricing, branding, legal content and commercial launch.
