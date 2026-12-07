Continue from Git checkpoint `5036a3c` and the existing persistent implementation checklist.

The official SUFISILK GST registration details are now available. Configure the following as the authoritative legal business information throughout the Business Hub.

## 1. Official business and GST information

- Brand Name: SUFISILK
- Registered Trade Name: SUFISILK
- Legal Business Name: SARFRAZ AHMAD FAROOQUI
- Proprietor: SARFRAZ AHMAD FAROOQUI
- Authorized Signatory: SARFRAZ AHMAD FAROOQUI
- Signatory Designation: Proprietor
- Constitution of Business: Proprietorship
- GSTIN: 09AAQPF3523M2ZC
- PAN: AAQPF3523M
- GST Registration Type: Regular
- GST State Code: 09
- State: Uttar Pradesh
- Country: India
- Currency: INR (₹)
- Timezone: Asia/Kolkata
- Financial Year: 1 April to 31 March
- Date of GST Liability: 15/11/2026
- GST Registration Valid From: 15/11/2026
- GST Registration Valid Until: Not Applicable
- GST Certificate Issue Date: 30/11/2026
- GST Certificate Type: Amended Form GST REG-06
- Additional Registered Places of Business: 0
- Additional Trade Names: None

### Registered principal place of business

- Building/Plot Number: PLOT NO A 23
- Road/Street: KURSI ROAD BKT
- Nearby Landmark: SCORPIO CLUB ROAD
- Locality: BASHA
- City/Town/Village: Basha
- District: Lucknow
- State: Uttar Pradesh
- PIN Code: 226026
- Country: India

Formatted invoice address:

SUFISILK  
Plot No. A 23, Kursi Road BKT,  
Near Scorpio Club Road, Basha,  
Lucknow, Uttar Pradesh - 226026, India.

GSTIN: 09AAQPF3523M2ZC

Website: https://sufisilk.com

Business Hub: https://hub.sufisilk.com

## 2. Centralized business settings

Create or update the existing Business Settings section to store all official information in one authoritative database record.

Organize settings into:

- General business information
- Registered legal information
- GST and taxation
- Registered business address
- Billing address
- Dispatch and warehouse addresses
- Bank and payment details
- Authorized signatory
- Invoice and document settings
- Brand assets
- Contact information
- Financial year settings

All modules must retrieve the relevant information from these centralized settings.

Do not hardcode legal business information separately into individual invoice templates, purchase orders, shipping labels or other documents.

Only authorized administrators may modify legal and GST information. Maintain an audit history of changes.

Provide a private GST registration certificate upload field in the existing document storage system.

Do not expose confidential business documents, PAN records, bank documents or signature artwork through public APIs.

Do not invent bank account details, UPI IDs, telephone numbers, email addresses, licence numbers or other information that has not been supplied.

## 3. GST tax configuration

Implement complete configurable Indian GST taxation support.

Support:

- GST-inclusive product pricing
- GST-exclusive product pricing
- Product-specific HSN codes
- Service-specific SAC codes
- Configurable GST rates
- Effective dates for tax rates
- CGST
- SGST
- IGST
- UTGST where applicable
- Cess where applicable
- Exempt and nil-rated supplies
- B2B and B2C transactions
- Registered and unregistered customers
- Place-of-supply determination
- Billing and shipping address handling
- GSTIN format and checksum validation
- GST state code validation
- Taxable value calculations
- Discount allocation
- Shipping charge taxation
- Tax rounding
- GST credit notes and debit notes
- Sales returns and partial refunds
- Purchase tax records
- Input tax credit eligibility records
- Output GST liability
- Financial year reporting

For ordinary domestic transactions where the supplier location and applicable place of supply are both Uttar Pradesh, apply CGST and SGST.

For ordinary interstate transactions, apply IGST according to applicable place-of-supply rules.

Handle statutory exceptions separately rather than determining GST solely from the customer's billing address.

Do not hardcode a universal GST rate for all products.

Perfumes, attars, gift sets, samples, packaging materials and other products must support individual approved HSN classifications and applicable tax rates.

Allow authorized staff to configure these values after accountant approval.

## 4. Professional GST invoice system

Complete the existing invoice system using the official SUFISILK business details.

Support:

- GST tax invoices
- Proforma invoices
- Credit notes
- Debit notes
- Purchase orders
- Delivery challans
- Packing slips
- Payment receipts
- Shipping labels
- Courier handover manifests
- Wholesale invoices

GST tax invoices should include all applicable statutory information:

- SUFISILK approved logo
- Registered trade name
- Legal proprietor name
- Registered seller address
- Seller GSTIN
- Invoice number
- Invoice date
- Order reference
- Customer name
- Billing address
- Shipping address
- Customer GSTIN, where applicable
- Place of supply
- State and state code
- Product description
- SKU
- HSN/SAC
- Quantity
- Unit of measurement
- Unit price
- Discounts
- Taxable value
- Applicable GST rate
- CGST amount
- SGST amount
- IGST amount
- Other applicable taxes
- Shipping charges
- Total tax
- Invoice total
- Round-off adjustment
- Amount in words
- Payment method
- Payment status
- Reverse-charge indicator, where applicable
- Authorized signatory
- Applicable invoice declarations

Include the following authorized signatory block:

For SUFISILK

SARFRAZ AHMAD FAROOQUI  
Proprietor / Authorized Signatory

Provide an optional private signature upload field.

Do not generate, imitate or fabricate the proprietor's handwritten or digital signature.

Support actual authorized signatures or legally permitted electronic invoice issuance workflows as applicable.

## 5. Invoice numbering and document integrity

Implement configurable, financial-year-based document numbering.

Suggested invoice format:

SS/26-27/00001

Suggested credit note format:

SS/CN/26-27/001

Suggested debit note format:

SS/DN/26-27/001

Suggested purchase order format:

SS/PO/26-27/001

Suggested delivery challan format:

SS/DC/26-27/001

These are proposed defaults and must remain configurable before the first commercial document is issued.

Validate applicable statutory numbering restrictions, including the GST invoice number length limit.

Requirements:

- Unique sequential numbering
- Financial year awareness
- Concurrent issuance protection
- Duplicate number prevention
- Separate document sequences
- Draft and issued document states
- Cancellation history
- Immutable issued invoice snapshots
- Historical seller and customer details
- Historical tax rates and calculations
- Audited corrections
- Credit and debit note references

Never silently modify an issued statutory invoice when product prices, GST rates, business addresses or customer information change.

Do not issue real commercial invoices during development or testing.

## 6. Invoice PDF and printing

Complete professional SUFISILK-branded document generation.

Support:

- A4 GST invoice PDF
- A5 invoice PDF
- 80mm thermal receipts
- 58mm thermal receipts
- 4 × 6-inch shipping labels
- Packing slips
- Product barcode labels
- Order barcode labels
- Bulk document printing
- Bulk PDF downloads
- Print previews
- Invoice email attachments

Provide configurable printing settings and reusable document templates.

Use the approved SUFISILK branding and preserve the exact master SS monogram. Do not redraw or modify the approved logo.

Ensure PDF documents are generated from saved authoritative document records, not temporary frontend calculations.

## 7. GST reports and accounting

Complete GST reporting and accounting reconciliation.

Include:

- Monthly GST summaries
- Quarterly GST summaries
- Financial year GST summaries
- B2B sales reports
- B2C sales reports
- Interstate sales reports
- Intrastate sales reports
- HSN-wise sales summaries
- Tax-rate-wise summaries
- Credit note summaries
- Debit note summaries
- Purchase GST reports
- Input tax credit records
- Output tax liability
- GST reconciliation
- Marketplace GST reconciliation
- Marketplace TCS records
- Applicable income-tax TDS records, separately from GST
- GSTR-1 preparation reports
- GSTR-3B preparation reports
- GSTR-2B import and purchase reconciliation
- Accountant-friendly CSV and Excel exports
- Tally-compatible accounting exports where practical

Distinguish recorded purchase GST from eligible, reconciled and claimed input tax credit.

Reports must support date ranges, financial years, channels, warehouses and document statuses.

Do not represent generated reports as successfully filed GST returns.

## 8. E-invoicing and e-way bill readiness

Implement configurable architecture for statutory e-invoicing and e-way bills where applicable.

Support:

- Applicability settings
- Turnover-based eligibility configuration
- Transaction-specific eligibility
- Invoice Reference Number (IRN)
- Acknowledgement number
- Acknowledgement date
- Official signed QR code storage
- E-invoice cancellation records
- E-way bill number
- E-way bill validity
- Transporter details
- Vehicle details
- Integration status
- API response logs
- Error handling and retries

Do not assume SUFISILK is currently required to generate e-invoices or e-way bills for every transaction.

Do not invent IRNs, government QR codes, acknowledgement numbers or e-way bill numbers.

Live statutory integrations must remain disabled until applicability is confirmed and valid authorization is available.

## 9. Compliance and document management

Reuse the existing private document storage architecture to support:

- GST registration certificate
- Manufacturing licences
- Trademark records
- Legal Metrology documents
- Supplier invoices
- Supplier IFRA certificates
- Safety Data Sheets
- Certificates of Analysis
- Product compliance documents
- Packaging approvals
- Bank documents
- Courier agreements
- Marketplace agreements

Support document categories, permissions, version history, expiry dates and renewal reminders.

Do not mark documents as legally verified merely because a file has been uploaded.

## 10. Continue all remaining Business Hub development

Continue the existing authorized implementation checklist, including:

- Full supplier catalogue management
- Purchase requests and approvals
- Remaining inventory operations
- Gift sets and bundles
- Channel-specific pricing
- Complete product costing and profitability
- Financial settlements and reconciliation
- Courier management and handover manifests
- Expanded website CMS
- Media Library
- Packaging and sticker artwork management
- Branding and SEO
- Marketing and promotional rules
- Coupons and discounts
- Customer loyalty
- Abandoned cart functionality
- Marketplace integration services
- Background jobs and automation
- Remaining administration features
- Security and audit controls
- Storefront integration readiness

Preserve the existing product rules:

- Perfumes: 50 ML and 100 ML
- Attars: 3 ML, 6 ML and 12 ML
- Gift sets and combinations: configurable
- Supplier fragrance names and sourcing information: private
- Supplier prices and formulations: private
- Only approved product information may be published publicly

Maintain two separate applications and GitHub repositories with one authoritative production Supabase database.

Do not create duplicate databases, dashboards, inventory systems or financial records.

## 11. Development and credit efficiency

Continue from checkpoint `5036a3c`.

Reuse all existing working functionality.

Do not repeat completed work, previous audits, unchanged tests or lengthy planning exercises unnecessarily.

Do not stop after implementing individual modules.

Continue implementing independent functionality even when external credentials, legal approvals or provider connections are unavailable.

Use configurable settings and clearly identify pending approvals instead of repeatedly interrupting development.

Do not fabricate successful integrations or test results.

Maintain the existing persistent implementation checklist, README and chat.md.

Save recoverable Git checkpoints.

Run consolidated automated tests and production builds at meaningful milestones.

Do not insert demonstration records into the production database.

## 12. Hosting and deployment

The completed SUFISILK Business Hub will be hosted on Hostinger through its GitHub repository.

Production domain: https://hub.sufisilk.com

Customer-facing storefront: https://sufisilk.com

Do not configure production hosting or deploy at this stage.

Do not modify the existing production storefront.

Keep the application portable and avoid unnecessary dependencies on Lovable-specific hosting services.

Continue until the maximum remaining authorized functionality is completed or an unavoidable execution limit is reached.

Provide one concise consolidated report containing:

- Completed functionality
- Verified workflows
- GST configuration status
- Remaining implementation work
- Genuine external dependencies
- Automated test results
- Production build status
- Latest Git checkpoint

Continue implementation immediately.