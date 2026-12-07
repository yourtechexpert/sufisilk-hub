# Continuation from 183ec5e

## Status

Implementation milestone only. The full remaining application is not complete. Latest brief is preserved verbatim in `docs/continue-183ec5e-requirements.md`; `roadmap.md` remains the single checklist.

## Added operational functionality

- Expiring/revocable own-supplier quotation links; 256-bit fragment capabilities, hashed private storage, bounded authenticated-capability endpoint, optional price/remarks response, read-only reference snapshot and staff acceptance. Accepted suggestions retire that supplier's old active reference but never mutate its historical price; competing suppliers remain private. New price history starts at this checkpoint; historical revisions are not fabricated.
- Purchase returns reduce current available warehouse stock/valuation, preserve original receipts and cap returned quantities. Supplier invoices calculate subtotal + tax + delivery − discount, with manual credits/payments/refunds, outstanding balances and retry protection. No money sent.
- Zero-stock opt-in supplier lots, recorded expiry, initial quarantine, inspected release, oldest-expiry eligible production consumption, lot-conserving transfers, return provenance and physical count reconciliation with captured-balance/last-modification checks. Historical untracked inventory remains untracked.
- Catalogue enrichment: lists for taxonomy, original ingredients, HSN/GST, permanent public images and SEO. Revisions/source content preserved. Atomic 50-row CSV/XLSX draft imports, selected-page taxonomy replacement, audited formula-safe page CSV export, draft duplication and archive. New duplicate gets no price/stock/variation approval. Excel uses first worksheet and exact untrimmed text; legacy XLS not supported.
- Legal invoice configuration without invented seller details, financial-year numbering, immutable issued GST invoice snapshots, accounting credit ceilings, shared full-text PDF/print output, invoice/order barcodes, packing slips and actual-AWB shipping labels in thermal size. Real seller/recipient details and HSN are required. Unsupported glyphs are refused, not silently removed. Physical printing unverified.
- Customer returns/RTO with barcode physical receipt, quality inspection, sellable-only restock and bounded approved-return refund records. Physical RTO prevents later delivery/COD. Manual actual COD settlement reconciles gross collection = fees + bank net, recording fees as expenses.
- Private date-filtered recorded finance, supplier outstanding/refund-due, channel order values and issued CGST/SGST/IGST totals. This is not full profit/cash-flow analysis or a statutory GST filing report.

## Verification

132 automated tests pass. Ten disposable PostgreSQL lifecycle suites apply all managed migrations, plus the concurrent reservation race. They cover capabilities, optional replies, reference privacy/history/review/expiry/revocation, purchase return/payment retries, lot quarantine/expiry/conservation/count staleness, exact text/batch rollback, invoice legal prerequisites/HSN/numbering/credits, aftercare barcode/QC/refund/RTO/COD rules and recorded finance aggregates.

Eight new signed-out page checks pass. The running supplier endpoint rejects missing/forged tokens and oversized streamed requests. Supplier UI test uses intercepted synthetic responses only. Shared PDF actually downloads in Chromium, includes Code 128, spans multiple pages and retains the final original text. Browser XLSX parsing retains leading zeros, whitespace and multiline descriptions. UI tests also exercise prepared-download activation, price-free packing slips and credit paise conversion.

Production build succeeds; platform compilation clean. No production test fixtures, source imports/publications, issued commercial invoices, real messages, external payments or deployment occurred. Live authenticated staff CRUD/document issuance, personal auth/email, physical printer/scanner and provider workflows remain unverified; user-managed Supabase cannot mint sandbox sessions.

## Legal document boundaries

Invoice particulars/series design was informed by [CBIC CGST Rule 46](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html). This is not a claim of complete statutory compliance. Digital signatures/e-invoice authorization, reverse-charge/place-of-supply edge cases, credit-note tax allocation/input credits and reviewed filing reports remain incomplete. Accounting credit PDFs clearly identify that limitation. Do not file or issue production documents without actual seller settings and reviewed acceptance.

## Remaining work

Full supplier catalogue/grade/sample/payment-term/document fields and purchase-request/receipt-QC workflow; historical lot onboarding/bin locations/finished transfers/counts/comprehensive valuation; dedicated taxonomy/gift sets/channel prices/media assignment/variation imports; statutory GST credits/signatures/e-invoices/handover manifests; full channel profitability/settlements/analytical exports; expanded CMS/SEO/artwork; marketing/loyalty/carts; marketplace mapping/synchronization services/configuration/logs/retries; storefront staging/cutover and administration expansion remain on the same checklist. Independent work is not mislabeled as blocked by personal sign-in tests.

## Genuine external dependencies

Actual GST certificate/legal seller details requested; settings remain blank. Existing Supabase leaked-password protection warning remains. Permanent public media hosting remains restricted as previously recorded. Payment/marketplace/courier/email authorizations remain necessary for live service operations; those connections were not changed or re-audited this turn. Production deployment and storefront changes require approval and were not performed.

## Modified areas

Shared navigation/record/operation/order/import/printing controls; new supplier, reconciliation, traceability, catalogue, document, aftercare and finance services/pages; tool-managed schema/types; shared document font asset pointer; test suites; dependency manifests; README, roadmap, chat.md and AGENTS.md. The reported `src/pages/Index.tsx` is absent from this project; no dummy template file or diagnostic suppression was created.
