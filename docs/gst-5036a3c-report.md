# Official GST continuation from 5036a3c

## Result and boundaries

The supplied certificate and full continuation brief are incorporated. This is a GST/legal/document milestone, not complete enterprise implementation or accountant compliance acceptance. No real invoice, order, payment, commercial tax rule, government identifier, signature artwork, deployment or storefront change was generated. The only imported live business content is the explicitly supplied official profile and private certificate.

## Authoritative official settings

- The existing document_settings singleton stores legal seller information, trade name, signatory designation, formatted invoice address and private registration/address/contact/bank/applicability fields. Existing general System settings links to Official business and GST, rather than claiming its general display name controls invoice identity.
- The supplied proprietor/signatory, GSTIN/state, PAN, registration dates/type, full structured address and formatted invoice address are retained. Unprovided bank/contact/signature information is blank. The April-start financial year and existing INR/Asia-Kolkata/India locale remain.
- Administrator writes require settings.manage in checked database functions, expected revisions and activity logging. Previous profile revisions are private. Ordinary invoice readers cannot query the private profile column; authorized settings readers use the checked profile read.
- The supplied GST_REGISTRATION.pdf is stored in the existing private-documents bucket as a versioned compliance GST record. Reserved compliance paths are not readable by staff holding only supplier permissions. Upload metadata must match actual storage, and the app checks bounded file headers for supported formats. Uploaded is explicitly not legally verified; no proprietor photo or signature has become a public asset.

## GST and documents

- GSTIN format/state/checksum validation now applies to new customer and legal-settings saves. Historical customer reads do not fail solely because an older stored identifier does not meet the new validator; settled business records are not rewritten.
- Effective-dated HSN/SAC rules support inclusive/exclusive modes, nil/exempt/taxable treatment, GST and percentage cess. Approval requires finance authority and an accountant evidence reference; approved/retired rules are immutable. No universal product tax rate is hardcoded or populated.
- Exact server-backed previews support discounts, inclusive tax extraction, ordinary CGST/SGST/IGST/UTGST and cess, using the approved rule effective on the specified date. Place of supply is supplied explicitly and is not inferred from billing address. Unsupported exceptions do not count as validated ordinary transactions.
- New orders and future tax invoices require matching approved product HSN/GST and an effective approved exclusive/no-cess rule. Inclusive/cess commercial integration is not finished and is refused rather than silently handled incorrectly. Invoice issuance requires explicit ordinary-domestic place-of-supply confirmation. Saved invoice lines retain tax-rule id/revision.
- Future invoice seller snapshots use an explicit public-document field projection, not the whole private profile. Profile changes leave issued invoices unchanged. UTGST is present in future relevant snapshots and both finance/GST summary paths.
- Configurable invoice and credit patterns use financial-year and width placeholders. Suggested defaults produce SS/26-27/00001 and SS/CN/26-27/001. Existing separate serialized sequences remain, with 16-character and width/exhaustion checks; patterns/prefixes lock after first issue.
- Amount-in-words and the supplied signatory block use saved invoice values. Shared PDF output supports A4, A5, 80mm, 58mm and 4×6 inches. No real signature is generated. Full branded/logo templates, physical printer acceptance, bulk output and email attachments remain unfinished.
- Bounded preparation reports use issued snapshot taxes, with date/channel/warehouse filters and B2B/B2C, HSN and rate grouping. Exports are audited page CSVs. Accounting credits are not deducted as statutory tax allocations, purchase GST is not labeled eligible ITC, and reports are not filed returns.

## Checks

- 147 automated unit/UI tests pass in 24 files, including exact GST splits/inclusive/cess/discounts, certificate checksum, private file types/headers, settings preservation/revisions, amount words and paper sizes.
- Eleven disposable SQL suites and concurrent reservation testing pass. New coverage includes arbitrary unapproved order-rate rejection, accountant approval, immutable retirement, invoice rule provenance/domestic confirmation, numbering, profile privacy/revision enforcement, real-upload requirement, snapshot-based reports and legal-profile changes leaving issued invoices unchanged. All synthetic business/auth/storage metadata fixtures are local-only.
- Live anonymous tests deny profile, private profile column, compliance-record and actual certificate access. Live final reads show one supplied certificate, zero commercial tax rules and zero issued invoices.
- Browser checks cover signed-out official settings, GST report, invoices and Notifications. Actual root not-found rendering works at the user viewport. Shared real PDF downloads work at all five sizes with verified page dimensions and full original text.
- PDF QA rendered and inspected all eight test pages. Narrow receipts initially split words; wrapping was corrected at word boundaries. Final pages show no clipping or overlapping content. The fixtures are output tests, not commercial invoices or approved branded designs.
- Production build passes; compilation is clean. User-managed external Supabase refuses sandbox session minting, so live authenticated settings/upload/issuance/report-export acceptance remains unverified. No credentials were requested.

## Reported diagnostics and checked paths

Rule: screens must show valid page content and only access known, typed signed-in account fields. The reported src/App.tsx/currentUser and src/pages/NotFound.tsx/boolean paths do not exist here. The actual root notFoundComponent returns JSX; the typed AuthState provider/useAuth guard, login, protected layout and Notifications consumer were read. Actual not-found and signed-out Notifications rendering were exercised with no corresponding runtime error. No dummy entry point or compiler suppression was created.

Rule: future documents use the authoritative seller information; issued documents preserve historical values and never disclose private profile data. Read/checked paths: official profile and general settings; document settings fetch/save; invoice issuance; accounting credits; PDF sections and print preview; packing slip and shipping sender projection; customer save/read; new order tax validation; finance summary; GST preparation report/export; public catalogue allowlist and public response. These consumers follow the shared source/snapshot boundary after this change. Purchase/proforma/debit/challan/manifest templates are not yet implemented and are not claimed checked or complete. Renewal jobs, statutory provider calls and bulk/email documents are likewise unfinished.

## Remaining work and dependencies

The existing roadmap retains supplier/purchasing, remaining inventory, gift sets/channel pricing, full costing/profitability/settlements, CMS/artwork/marketing/marketplaces/automation/admin work. This brief adds unfinished statutory GST credits/debits, inclusive/cess/discount/shipping commercial paths, B2B exceptions/reverse charge, purchase ITC/GSTR-2B/TCS/TDS, full statutory documents/reporting, e-invoice/e-way-bill records/adapters, branded/bulk/email output, signature assignment and compliance renewals. These are implementation tasks, not all external blockers.

Accountant-approved classifications/rates/applicability, genuine signatures, missing bank/contact/dispatch details and provider authorizations are genuine external inputs. Live staff acceptance, permanent public images and the existing leaked-password protection setting remain unresolved. Future Hostinger configuration, asset-serving portability and storefront integration require a separate authorized deployment; none occurred.
