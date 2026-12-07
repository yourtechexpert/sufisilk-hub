# Complete-application continuation report

## Application status

The Hub is **not complete and not production-ready**. Work continued from `0c8235c` across inventory, purchasing, customer support, packaging, dashboard, CMS, communications/channel drafts and automation. The full master brief is preserved verbatim in `docs/complete-application-requirements.md`; `roadmap.md` remains the single requirement-classified checklist. No original storefront file, production deployment, hosting configuration or commercial test transaction was changed/created.

### Added and exercised slices

- Finished inventory: whole-unit transfers, reasoned adjustments, immutable movements, current available/reserved quantities, revision-snapshot physical counts and stale/reserved-stock refusal. Safe bounded read projections work with inventory permission alone. Reconciliation additions do not invent batch traceability or verified costs.
- Purchasing: private supplier/material SKU mappings, original names, grades, lead times, reference prices, samples, payment terms and document references; purchase-request quantity/date/reason/review records. Requests do not automatically create POs or receive goods. Active supplier SKUs reject duplicates.
- Customer support: private priorities/categories, full complaint/resolution text, existing customer/product selections and optional order/batch/staff IDs, internal notes/reference fields and prior versions. Closing requires a resolution; closed records cannot be silently reopened or changed. Messages, refunds, attachments and response-time reporting are not completed by this register.
- Packaging/artwork: existing file references, dimensions, print materials/method/colours/instructions, reference costs and product/variation/supplier assignment. Approval requires an explicit file/review reference and existing catalogue publication permission. Approved versions must return to draft before changes; artwork is not redrawn or labelled legally compliant.
- Channel drafts: exact seller SKU/listing/variation/channel/price/fulfillment references, revisions and internal review. Duplicate active channel SKUs are refused. No connection, publication, order import or stock synchronization is claimed.
- Email Studio: versioned plain-text subject/body/reply-to/purpose drafts, review references and inert full-text preview. No provider, sender, message delivery, consent automation or campaign was activated.
- Dashboard: today/yesterday/7-day/30-day/month/previous-month/financial-year/custom ranges in India time; real recorded orders/customers/receipts/refunds/expenses, recent orders, channel counts and current inventory/approval/shipment/expiry queues. Quick links follow permissions. No missing profitability, recognized revenue or finished valuation is fabricated; unknown raw-material costs remain explicit. Some links open relevant records rather than fully filtered records.
- CMS: existing records now support content types, ordering, visibility, reviewed lifecycle, private full-text previews/history, recovery into a draft, Hub-only publication, scheduling and withdrawal. Published content cannot be silently edited. This is not a complete structured homepage/menu/journal/SEO system or storefront consumer integration.
- Automation: durable queue, hourly dispatcher, transaction locks, dedupe keys, pause/resume/manual queued work, three-attempt recovery, actual affected counts/durations and retained SQLSTATE-only failures. Five internal tasks cover low stock, material expiry, quality reminders, compliance expiry and already reviewed scheduled CMS content. All other requested automation remains open.

### Real scheduled execution

The native database scheduler executed at **19:00 UTC on 7 December 2026**. Four jobs succeeded with zero matching business records. Low stock failed because the existing reorder threshold is stored as decimal text. Both the dashboard and notification-job comparisons were corrected without changing saved material values. The same real failed run was retried successfully at attempt two, retaining its original failure in `error_history`. Subsequent read-only verification shows all five actual runs succeeded, each affecting zero production business records. No fake success or notification fixtures were inserted into production.

The dispatcher is scheduled once hourly (`0 * * * *`): **24 scheduled checks daily**, independent of an open browser. Manual runs/retries are queued, not reported immediately completed. It neither sends email nor verifies backup/provider outcomes.

## Testing

- **175/175 automated tests pass**, 26 files, zero failing tests; 28 new rule/UI tests relative to the accepted 147-test baseline.
- **Thirteen isolated SQL suites pass**, plus concurrent reservation protection. All managed migrations replay in disposable local PostgreSQL. New suites exercise finished-stock conservation/idempotency/stale counts/reservations, six work kinds and history, approved/closed-record guards, CMS full-text recovery/publication gates, inventory-only read paths, India date boundaries, receipt/refund/active-expense totals, private metric redaction, durable task outcomes/dedupe/pause/retries/sanitized failures and scheduled reviewed content.
- Local cron is an **API contract stand-in**, not a simulated native scheduler. Native scheduled execution is separately evidenced by actual production cron/run records above.
- Four new UI interaction tests exercise actual form payloads, retained full text/prior revision, stable stock retry keys and changed dashboard date requests using isolated mock responses. They are not live staff-authorization tests.
- Running Chromium: **30 protected-route checks**, ten routes at 1280×1800, 906×674 and 390×844, plus the real not-found screen at each size. Private routes redirect signed-out users, without horizontal page overflow or page/runtime errors. The deliberately nonexistent route correctly returns HTTP 404. Login/404 screenshots were inspected.
- Read-only live security checks confirm RLS on all five new public tables, no anonymous read grants and no direct authenticated writes. SQL tests confirm private worker execution is not available to ordinary staff and viewer metrics/records are withheld. No separate comprehensive security/dependency/accessibility audit is claimed.
- **Current TypeScript compilation passes. Latest platform build check: `build OK` (19:10:24 UTC).** The platform log was initially absent, so manual `oj typecheck -b --noEmit` was used; the timestamped log later became available and confirms the corrected source. A separate Hostinger-target production bundle/runtime has not been built or verified.
- Live signed-in staff forms/CRUD, uploads, device print/scanner compatibility, provider delivery and backup restoration remain unverified.

## Reported variant error

`src/pages/Index.tsx` is absent. The rule is: appearance choices belong to typed UI controls, not arbitrary HTML element properties. Current Button, Badge and Alert consume their typed appearance options and map them to classes; source search found no DOM `.variant` access corresponding to the supplied diagnostic. The actual route/not-found code was read and the running not-found page checked. No dummy entry file, type suppression, permission change or settled-business-record edit was made for that diagnostic.

## Remaining application work

All remaining authorized work is classified on `roadmap.md`, not hidden as credential blockers. Major independent gaps include complete incoming quality/three-way purchasing, warehouse bins and finished traceability/valuation, formula planning/QC/recalls/calculators, bundle/sample stock and taxonomy, complete order/customer/address/partial-fulfillment/returns/POS/wholesale workflows, courier packages/serviceability/manifests, statutory GST credits/debits and inclusive/cess commerce, ITC/accounts/bank/settlement reconciliation and actual profitability, structured CMS/media/SEO, promotions/loyalty/retention, provider/import/sync adapters, remaining automation, custom/scoped staff permissions/MFA/inactivity, cross-record search and storefront customer/cart/checkout/payment/support contracts.

Genuine external inputs remain accountant-approved rules/applicability, actual missing bank/contact/signature details, public-media configuration, authorized seller/payment/courier/email providers, personal staff acceptance, hardware testing and backup-restore evidence. Leaked-password protection remains disabled. None of these excuses the independent implementation still listed above. Optional bottle authentication and advanced public distributor/affiliate programmes remain disabled until approved.

## Deployment readiness

- Framework: TanStack Start, React 19, TanStack Router/Query, SSR and authenticated server functions.
- Build command: `bun run build` → `vite build`. Installed Vite requires Node `^20.19.0 || >=22.12.0`.
- Current target: Nitro/Cloudflare Worker through existing Vite configuration. This is not a static SPA. Hostinger requires a supported SSR runtime and a verified Node-compatible target/output/entry adaptation before deployment; no compatibility result or output directory is invented here.
- Browser env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Server env: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`; privileged supplier/private administrative paths also require server-only `SUPABASE_SERVICE_ROLE_KEY`. Never put the private key in browser env or Git.
- Database: new migrations are applied to the existing shared external project; local replay passes. Historical `database/migrations/` remains unapplied and unchanged.
- Git source checkpoint is committed after final checks and named in the closing report. Existing repository metadata/connections are preserved.
- Before hosting: verify actual SSR output, environment/secrets, deep-link refresh, recovery callbacks, cache/security headers, CDN/font portability, migration/restore and application rollback. Hostinger/DNS/production storefront changes require authorization and were not performed.

## Files

Updated shared records/navigation/dashboard/health pages, new finished/work/CMS/automation schemas/server functions/screens/routes, generated database types/route tree, eight tool-managed migrations, two isolated SQL suites, two unit/UI test files and local cron-contract test setup. `chat.md`, `README.md`, `roadmap.md`, `AGENTS.md` and the full brief/report are saved. User business constraints are retained in project memory.
