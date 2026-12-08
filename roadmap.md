# SUFISILK Business Hub — Roadmap

## Current cycle — consolidated remaining Phase 5B + Phase 6

### Complete-all-remaining continuation (8 December 2026)
- [x] Audit all 100 sidebar entries, registered routes, placeholder pages, inert controls, hardcoded metrics, permission gaps and disconnected workflows; preserve findings in docs/complete-all-remaining-report.md and generated docs/navigation-audit.json
- [x] Replace the three confirmed manufacturing availability pages with authoritative material/packaging/lot/purchasing/recipe views and warehouse-weighted recipe estimates/recorded batch costs
- [x] Add internal material codes, supplier references, linked products and compatibility notes without duplicate stock records
- [x] Record actual QC sellable/rejected output; finished balance and movement ledger use accepted units; historical planned quantities and material costs remain unchanged
- [x] Connect approved channel quantity tiers to order creation; retain price and effective tax-rule snapshots and show them on orders
- [x] Add connected sales, product, customer-account, channel and current-stock reports, exact monetary text and permission-audited page exports
- [x] Prepare explicit published-visible CMS read contract without changing the storefront or exposing drafts/private revision data
- [x] Consolidate 16 genuine duplicate catalogue/CMS/inventory menus; keep old /m/ links as permanent redirects, not deleted paths
- [x] Add navigation completeness checks, dedicated printing permission, report domain visibility and accurate infrastructure labels
- [ ] Finish all 24 remaining placeholder entries and all recorded incomplete workflows below; implementation work, not solely credential blockers
- [ ] Finish fragrance SDS/IFRA/allergen association, allocation/reserved materials, actual variable consumption, componentized overheads and finished-cost provenance
- [ ] Live signed-in browser acceptance unavailable: external backend cannot mint isolated sandbox sessions; never request a personal password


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

### Complete-application continuation from 0c8235c
- [x] Master brief retained verbatim; twelve navigation groups and shared backend preserved
- [x] Finished-stock transfers, reasoned adjustments, revision-snapshot counts and immutable movement history; reserved-stock protection and whole-unit/retry checks
- [x] Private, typed supplier catalogue, purchase-request, customer-support, artwork, channel-mapping and email-template registers with bounded history; these are workflow slices, not complete modules
- [x] Approved work revisions reopen as drafts; closed tickets are immutable; active supplier/channel SKU mappings reject duplicates
- [x] Real date-filtered dashboard activity, current approval/shipment/stock/expiry queues, authorized shortcuts, channel counts and recent orders; no fabricated revenue/profit
- [x] Existing CMS review, approval, visibility/order/type settings, Hub-only publication, scheduling, withdrawal, complete-text version recovery and private preview
- [x] Durable hourly dispatcher and queue for five internal jobs: low stock, lot expiry, quality reminders, compliance expiry and reviewed CMS publication; pause/resume/manual queue/retry, bounded attempts, real counts and sanitized retained failures
- [x] Real cron ran at 19:00 UTC; four jobs succeeded initially, low-stock text/numeric comparison failed, both low-stock paths corrected and that actual failed job retried successfully. Zero affected production business records; historical failure retained
- [x] 175 automated tests / thirteen isolated SQL suites plus concurrent protection pass; thirty signed-out browser boundaries and three real 404 checks pass
- [x] Current compiler and latest platform build check pass (build OK); Hostinger runtime output remains untested
- [x] Hostinger-compatible Node.js production build (`build:node`, verified locally, not deployed)
- [ ] Live signed-in acceptance and deployment-target verification
- [ ] Full remaining module acceptance and production readiness; see requirement classifications below

### Unfinished independent implementation — resume here, not an external blocker
- [ ] Complete supplier catalogue/quotation/PO linkage and receipt-quality approval workflows (catalogue fields and purchase-request review registers now implemented)
- [ ] Historical-stock lot onboarding, warehouse/bin locations, batch-traced finished operations, wastage classifications and complete end-to-end valuation (untracked finished transfers/adjustments/counts now implemented)
- [ ] Dedicated taxonomy entities, gift-set composition, Media Library assignment, variation/bundle bulk import/export and original-storefront source import execution
- [ ] Statutory GST credit-note tax allocations, place-of-supply/reverse-charge edge cases, digital signature/e-invoice integration, handover manifests and printer-specific physical acceptance
- [ ] Channel-specific costs/profitability, marketplace settlements, input GST/credit-adjusted filing reports, historical cash-flow and complete analytical exports
- [ ] Complete structured CMS/homepage/navigation/journal/SEO, artwork file assignment/compliance and storefront consumer integration (typed CMS lifecycle and artwork version register now implemented)
- [ ] Coupons, promotions, segmentation, loyalty, carts and email campaign/delivery management (private plain-text Email Studio drafts now implemented)
- [ ] Marketplace synchronization/imports/reconciliation and courier adapter interfaces (internal SKU mapping drafts now implemented)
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

## Master requirement classification — current continuation

All modules below remain **partially implemented**, unless explicitly marked otherwise. Verified slices do not mean full-module acceptance. Prior isolated lifecycle checks are rerun by the consolidated harness; live staff acceptance remains separate.

| Master area | Classification | Outstanding independent implementation |
| --- | --- | --- |
| Overview / business intelligence | Partially implemented | Matched revenue/profitability, repeat customers, calendar, category/product/slow-stock analytics and record-filter deep links |
| Sales / multichannel orders | Partially implemented | Draft editing, guest/address management, shipping/discount/coupon integration, partial fulfillment/cancellations, attachments, exchanges/replacements |
| Customers | Partially implemented | Multiple addresses, B2B/groups/tags/consent, histories/lifetime value, privacy/retention workflows |
| Customer support | Partially implemented | Communication/response-time reports, uploads and linked-record pickers for order/batch/staff; live signed-in acceptance |
| POS / cash registers | Not implemented | Shared-order POS, cash opening/closing, mixed tenders and daily reconciliation |
| Wholesale / distributors | Partially implemented | Price lists/MOQs/quotes, credit limits/terms, territories/reps/commissions; public portal deferred until approval |
| Catalogue / taxonomy / bundles | Partially implemented | Dedicated taxonomies, bundle component stock/costs, samples/testers, scheduled prices/publication, variation imports, reviewed source execution |
| Bottle authentication | Deferred with reason | Optional secure serial/QR/scan/recall architecture; activation requires approval; never claim scan proves authenticity |
| Inventory / warehouses / traceability | Partially implemented | Bins/zones, finished batch provenance and valuation, FIFO/FEFO allocations, transit/damage classifications, historical lot onboarding |
| Manufacturing / QC / recall | Partially implemented | Formula approval/version lifecycle, planning/reservations/maturation dates, actual yield/rework/wastage, expanded inspections/calculators and recalls |
| Purchasing / suppliers | Partially implemented | Supplier catalogue → quotation/request → PO linkage, amendments, three-way matching, advances/due dates/reminders and full incoming quality workflow |
| CMS / media / SEO / branding | Partially implemented | Structured sections/menus/article metadata/SEO projections, media metadata/usage/deletion protection/optimization, consumer contracts; exact approved artwork untouched |
| Packaging / artwork | Partially implemented | Actual private uploads/previews, approval dates, declarative compliance checklists, quantities/cost linkage and physical print acceptance |
| Shipping / fulfillment | Partially implemented | Courier masters/rates/serviceability/eligibility, packages/partial shipments/handover manifests/NDR/claims and courier-invoice matching |
| Barcode / printing | Partially implemented | Record-linked scans across inventory, camera scanning, bulk output/template/history/settings and printer/scanner hardware verification |
| Finance / GST / accounting | Partially implemented | Full inclusive/cess/discount/shipping commerce, statutory credits/debits/exceptions, purchase ITC/GSTR-2B, ledgers/accounts/reconciliation/period locks and actual cost/profitability |
| Marketing / loyalty / campaigns | Not implemented beyond template drafts | Coupons/promotions/stacking, loyalty/gift-card ledgers, affiliates/influencers, segmentation and consent-aware retention |
| Email Studio | Partially implemented | Provider/senders/attachments/variables/delivery/retry integration and branded HTML; no emails sent |
| Sales channels / integrations | Partially implemented | Account configuration, manual import/export adapters, order/event/settlement reconciliation, stock/price allocation and actual authorized provider sync |
| Reports / BI | Partially implemented | Complete dimension filters, saved filters, analytical Excel/PDF exports and matched financial/marketing reports |
| Automation | Partially implemented | Five internal database tasks operational; supplier/customer payment reminders, maturation, messaging/promotions/marketplace/backup tasks remain unimplemented |
| Compliance Centre | Partially implemented | Expanded categories/relations/issue/renewal records, professional product compliance checks and verification workflows; certificate remains private and unverified |
| Administration / staff | Partially implemented | Custom roles, warehouse-scoped permissions, MFA/inactivity policies, operational preference/printing/email configuration and personal auth acceptance |
| Security / backup / recovery | Partially implemented | Live staff/browser acceptance, upload/content validation expansion, provider/webhook security, actual backup/restore evidence and recovery rehearsal |
| UX / search / performance | Partially implemented | Cross-record global search, reusable saved filters/bulk flows, full-page signed-in mobile/accessibility/performance acceptance |
| Storefront readiness | Partially implemented | Approved public catalogue exists; CMS/customer/cart/checkout/payment/order/returns/review/enquiry contracts and authorized cutover remain incomplete |
| Hosting / deployment | External authorization required | Current output targets Workers; Hostinger runtime adapter/build-output verification, secrets, callbacks/headers/caches and migration/rollback rehearsal before deployment |

Genuine external inputs remain accountant approvals, real bank/contact/signature information, public-media configuration, authorized providers/seller/courier accounts, personal staff acceptance, hardware testing and backup-restore evidence. They do not block the independent implementation listed above. No production deployment or storefront modification is authorized.

- [x] Printing: approved sticker sizes and label presets
- [x] Hostinger deployment guide (docs/hostinger-deployment.md)
- [ ] Remaining areas of docs/continue-e7647f9-requirements.md
- [x] Channel price lists (retail/wholesale/marketplace) with approval
- [x] Apply approved channel prices to existing order creation, with historical price/tax snapshots
- [ ] Complete POS with the same approved pricing and customer-account rules

- [ ] Remaining-implementation brief (docs/remaining-implementation-requirements.md): all sections open
