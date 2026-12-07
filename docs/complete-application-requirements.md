# SUFISILK BUSINESS HUB — COMPLETE APPLICATION IMPLEMENTATION

## 1. Development objective

Continue from the latest Git checkpoint `0c8235c`.

The objective is to complete the entire SUFISILK Business Hub as a centralized ERP, manufacturing, inventory, purchasing, sales, e-commerce, finance, marketing and business management application.

Do not focus exclusively on GST, invoicing or any individual module.

The latest GST milestone is accepted as an implementation checkpoint, not final application acceptance.

Current reported baseline:

- 147 passing automated tests.
- 11 passing isolated SQL test suites.
- Concurrent stock protection tested.
- Production build passing.
- Official SUFISILK GST information saved.
- Private GST certificate storage implemented.
- Supplier quotation links implemented.
- Purchasing and inventory workflows partially completed.
- Manufacturing and production traceability implemented.
- Manual sales and fulfillment workflows implemented.
- PDF document generation implemented.
- Returns, refunds and COD reconciliation partially implemented.

Read the existing project instructions, README, chat.md and persistent implementation checklist.

Combine those requirements with this master specification.

Complete the maximum possible functionality in one consolidated development cycle.

## 2. Mandatory architecture

Maintain the following architecture:

- Customer-facing storefront: https://sufisilk.com
- Private Business Hub: https://hub.sufisilk.com
- Two separate applications.
- Two separate GitHub repositories.
- One authoritative production Supabase database.
- Existing Supabase project: `pbgenliimnwzltvdzirt`.
- GitHub for source code and version control.
- Hostinger for eventual Business Hub production hosting.
- Lovable for current application development.

Do not create another production database, duplicate backend, duplicate administration dashboard or independent inventory system.

The Business Hub must become the authoritative source for:

- Products.
- Product variations.
- Pricing.
- Inventory.
- Manufacturing.
- Suppliers.
- Purchasing.
- Customers.
- Orders.
- Payments.
- Financial records.
- Website content.
- Product images.
- Marketing.
- Marketplace integrations.
- Business settings.

Keep the application portable and independent of Lovable-specific hosting requirements.

Do not deploy or modify the existing production storefront during this development cycle.

## 3. Application navigation

Retain the existing 12 primary navigation groups.

1. Overview
2. Sales
3. Catalog
4. Inventory
5. Manufacturing
6. Purchasing
7. Website
8. Marketing
9. Sales Channels
10. Finance
11. Reports
12. Administration

Organize additional functionality underneath these groups.

Do not unnecessarily increase the number of primary sidebar sections.

Preserve the existing application design system while improving usability, consistency, accessibility and responsiveness.

# MODULE 1 — OVERVIEW AND BUSINESS DASHBOARD

Replace basic informational dashboard sections with actionable business intelligence.

Implement:

- Today, yesterday, last 7 days, last 30 days, current month, previous month, financial year and custom date filters.
- Total sales.
- Net sales excluding GST.
- Gross profit.
- Contribution profit.
- Net profit where sufficient accounting data exists.
- Total orders.
- Average order value.
- Total customers.
- Repeat customers.
- Inventory valuation.
- Raw material valuation.
- Finished product valuation.
- Outstanding supplier payments.
- Outstanding customer payments.
- Pending shipments.
- Pending purchase approvals.
- Pending quality approvals.
- Low-stock alerts.
- Expiring material alerts.
- Manufacturing batches in progress.
- COD amounts awaiting reconciliation.
- Marketplace settlements awaiting reconciliation.
- Revenue and profitability charts.
- Sales by channel.
- Sales by category.
- Best-selling products.
- Most profitable products.
- Slow-moving inventory.
- Recent orders.
- Recent purchases.
- Recent manufacturing activity.
- Business calendar.
- Pending actions and approvals.
- Critical system warnings.

Provide quick actions for:

- Create order.
- Add customer.
- Add product.
- Create purchase order.
- Create production batch.
- Scan barcode.
- Print documents.
- Record expense.
- Record payment.

Dashboard cards must link to relevant filtered records.

Use real database values only.

Do not display fabricated sales charts, orders or financial data.

Move detailed technical health information primarily into Administration → System Health.

# MODULE 2 — SALES AND ORDER MANAGEMENT

Complete centralized order management for:

- SUFISILK website.
- Manual orders.
- Office sales.
- POS sales.
- Wholesale orders.
- Amazon.
- Flipkart.
- Myntra.
- Future marketplace channels.

Support:

- Order creation.
- Order editing before applicable confirmation.
- Draft orders.
- Customer selection.
- Guest customers.
- Billing and shipping addresses.
- Product and variation selection.
- Barcode-based product selection.
- Discounts.
- Coupons.
- Shipping charges.
- GST calculations.
- Payment recording.
- Partial payments.
- Advance payments.
- Outstanding balances.
- Prepaid orders.
- COD orders.
- Order notes.
- Internal staff notes.
- Order activity history.
- Order attachments.
- Order confirmation.
- Inventory reservation.
- Picking.
- Packing.
- Dispatch.
- Delivery.
- Partial fulfillment.
- Partial cancellation.
- Full cancellation.
- Returns.
- Exchanges.
- Replacements.
- Refunds.
- Return-to-origin.
- Lost shipments.
- Damaged shipments.
- COD reconciliation.
- Bulk order actions.
- Order exports.
- Order search and filters.

Keep order, payment, fulfillment and return statuses logically separate.

Maintain transactional inventory consistency.

Prevent duplicate orders, duplicate stock deductions and duplicate payment records.

## Customer management

Implement:

- Customer profiles.
- Multiple addresses.
- Customer GSTIN.
- B2B and B2C classification.
- Order history.
- Payment history.
- Returns history.
- Customer lifetime value.
- Customer groups.
- Customer tags.
- Internal notes.
- Communication history.
- Marketing consent.
- Customer account status.
- Customer data export.
- Customer privacy and deletion workflows, subject to statutory record retention.

## Customer support

Implement:

- Customer support tickets.
- Website contact enquiries.
- Order-related enquiries.
- Product complaints.
- Damaged bottle complaints.
- Leaking bottle complaints.
- Replacement requests.
- Refund requests.
- Ticket priorities.
- Ticket assignments.
- Internal notes.
- Customer communication history.
- Attachments.
- Resolution status.
- Response time reporting.

Connect support tickets to customers, orders, products and manufacturing batches where applicable.

## POS and offline sales

Create a streamlined point-of-sale interface supporting:

- Barcode scanning.
- Quick product search.
- Product variations.
- Walk-in customers.
- Registered customers.
- Cash payments.
- UPI payment recording.
- Card payment recording.
- Mixed payment methods.
- Discounts.
- Receipt printing.
- Cash register opening and closing.
- Daily cash reconciliation.
- Warehouse-specific inventory.
- Staff-wise sales reporting.

POS must use the same inventory, customer, order and finance systems.

Do not create a separate POS database.

## Wholesale and B2B

Implement:

- Wholesale customer accounts.
- Retailer accounts.
- Distributor accounts.
- Wholesale price lists.
- Quantity-based pricing.
- Minimum order quantities.
- Wholesale quotations.
- Proforma invoices.
- Credit limits.
- Payment terms.
- Outstanding balances.
- Payment reminders.
- Distributor territories.
- Sales representative assignments.
- Configurable commission records.

Keep advanced distributor self-service portals disabled until specifically approved for public access.

# MODULE 3 — PRODUCT CATALOGUE

Complete the centralized product management system.

Product types:

- Perfumes.
- Attars.
- Gift sets.
- Combos.
- Discovery sets.
- Samples.
- Testers.
- Future product types.

Product size rules:

- Perfumes: 50 ML and 100 ML.
- Attars: 3 ML, 6 ML and 12 ML.
- Gift sets and discovery sets: configurable components.

Do not introduce unauthorized perfume sizes.

Implement:

- Product name.
- Internal product name.
- Original supplier fragrance name.
- Product description.
- Short description.
- Product category.
- Product collections.
- Gender classification.
- Men, women and unisex.
- Fragrance family.
- Top notes.
- Middle notes.
- Base notes.
- Fragrance concentration.
- Occasion.
- Season.
- Fragrance characteristics.
- Longevity and projection information where substantiated.
- Ingredients.
- Allergen declarations.
- Usage instructions.
- Safety warnings.
- Storage instructions.
- Shelf life.
- Product dimensions.
- Product weight.
- Shipping weight.
- Packaging dimensions.
- Product images.
- Image galleries.
- Product videos.
- Product variations.
- Unique SKUs.
- Internal barcodes.
- Approved GTIN/EAN identifiers.
- HSN codes.
- GST rules.
- MRP.
- Selling price.
- Cost price.
- Wholesale price.
- Channel-specific prices.
- Promotional prices.
- Scheduled pricing.
- Product availability.
- Product status.
- Publication scheduling.
- SEO metadata.
- URL slugs.
- Related products.
- Cross-sells.
- Upsells.

## Product lifecycle

Support:

- Draft.
- Under review.
- Approved.
- Scheduled.
- Published.
- Unpublished.
- Discontinued.
- Archived.

Prevent incomplete or unapproved products from being published.

Provide:

- Product duplication.
- Bulk editing.
- Bulk category assignment.
- Bulk price updates.
- Bulk publication controls.
- CSV import/export.
- Excel import/export.
- Import preview.
- Validation reports.
- Duplicate detection.
- Import rollback.
- Exact-text preservation for SKUs and barcodes.

Preserve the existing Excel exact-text safeguards.

## Gift sets and combinations

Implement:

- Multiple product components.
- Configurable component quantities.
- Bundle-specific pricing.
- Gift packaging costs.
- Bundle-specific SKU.
- Bundle-specific barcode.
- Fixed bundles.
- Configurable bundles.
- Component-level inventory deduction.
- Bundle availability calculations.
- Bundle profitability.

Prevent overselling when individual components are unavailable.

## Samples and testers

Support:

- Sample inventory.
- Tester inventory.
- Discovery sets.
- Complimentary samples.
- Promotional sample distribution.
- Influencer sample dispatch.
- Sample expenses.
- Sample voucher redemption.
- Sample-to-purchase conversion tracking.

Do not change the approved core perfume and attar size rules when adding samples.

## Product authentication

Implement optional architecture for:

- Unique product serial numbers.
- Individual bottle QR codes.
- Batch verification.
- Verification scan history.
- Duplicate-scan alerts.
- Product registration.
- Recall notifications.

Use secure unpredictable identifiers.

Do not claim that scanning a valid code alone proves product authenticity.

Keep this functionality configurable and disabled until approved.

## Private supplier information

Original supplier fragrance names, supplier prices, formulations, manufacturing costs and sourcing information must remain private.

Never expose these through storefront APIs, marketplace feeds or public product pages.

# MODULE 4 — INVENTORY AND WAREHOUSE MANAGEMENT

Complete centralized inventory management for:

- Fragrance oils.
- Perfumer's alcohol.
- Carrier oils.
- Other formulation materials.
- Bottles.
- Caps.
- Sprayers.
- Roll-on components.
- Stickers.
- Labels.
- Boxes.
- Packaging materials.
- Finished perfumes.
- Finished attars.
- Gift sets.
- Samples.
- Testers.

Support:

- Multiple warehouses.
- Warehouse locations.
- Storage zones.
- Shelf and bin locations.
- Raw material inventory.
- Finished product inventory.
- Available stock.
- Reserved stock.
- Quarantined stock.
- Damaged stock.
- Expired stock.
- Stock in transit.
- Returned stock.
- Stock awaiting quality approval.
- Opening balances.
- Stock receipts.
- Stock issues.
- Stock transfers.
- Stock adjustments.
- Stock reservations.
- Stock release.
- Physical stock counts.
- Cycle counting.
- Stock reconciliation.
- Stock movement history.
- Inventory valuation.
- Reorder levels.
- Minimum and maximum stock.
- Low-stock notifications.
- Reorder suggestions.
- Dead-stock reporting.
- Slow-moving inventory reporting.

## Lot and batch management

Maintain:

- Supplier lot number.
- Internal lot number.
- Receipt date.
- Manufacturing date.
- Expiry date.
- Retest date.
- Supplier information.
- Purchase reference.
- Quality status.
- Storage conditions.
- Quantity received.
- Quantity consumed.
- Quantity remaining.
- Cost per unit.

Implement FIFO and FEFO picking rules where appropriate.

Do not allow expired, rejected or quarantined materials to enter approved production.

Support full forward and backward traceability between suppliers, materials, production batches, finished products and customer orders.

## Inventory transaction integrity

Use transactional database operations.

Prevent:

- Negative inventory.
- Duplicate stock movements.
- Duplicate goods receipts.
- Duplicate order deductions.
- Concurrent overselling.
- Unauthorized stock adjustments.

Do not permit silent modification of historical stock ledger entries.

Corrections must create auditable adjustment or reversal transactions.

# MODULE 5 — FRAGRANCE MANUFACTURING

Complete perfume and attar manufacturing management.

## Raw material management

Support:

- Material name.
- Supplier name.
- Material category.
- Supplier reference.
- Purchase unit.
- Storage unit.
- Production unit.
- Approved unit conversions.
- Material-specific density.
- Cost per unit.
- Safety documentation.
- IFRA documentation.
- Certificates of Analysis.
- Allergen information.
- Shelf life.
- Storage instructions.
- Reorder level.

Support kilograms, grams, litres, millilitres, pieces, packs and boxes.

Never assume kilograms and litres are interchangeable.

Require approved material-specific density for weight-to-volume conversions.

## Formulations and bills of materials

Implement:

- Formula creation.
- Formula version history.
- Approved formula versions.
- Fragrance oil concentration.
- Carrier oil quantities.
- Alcohol quantities.
- Other ingredient quantities.
- Packaging components.
- Production unit.
- Formula scaling.
- Expected yield.
- Expected material loss.
- Expected production cost.
- Formula approval workflow.

Historical production batches must retain the formula version used at the time.

Restrict access to confidential formulations.

## Manufacturing calculators

Provide:

- Fragrance concentration calculator.
- Formula scaling calculator.
- Batch quantity calculator.
- Density conversion calculator.
- Material requirement calculator.
- Expected bottle yield calculator.
- Production loss calculator.
- Cost per ML calculator.
- Cost per bottle calculator.
- Packaging cost calculator.
- Target selling price calculator.
- Target contribution margin calculator.

Calculations must distinguish weight-based and volume-based formulations.

Do not recommend unsafe fragrance concentrations or assume universal IFRA limits.

## Production planning and batches

Support:

- Production requests.
- Production planning.
- Material availability checks.
- Material reservations.
- Production batch numbers.
- Formula selection.
- Planned production quantities.
- Actual production quantities.
- Material consumption.
- Batch mixing records.
- Maturation start date.
- Expected maturation completion.
- Actual maturation completion.
- Filtration records.
- Filling records.
- Bottling records.
- Packaging records.
- Expected yield.
- Actual yield.
- Wastage.
- Evaporation loss.
- Rejected quantities.
- Rework.
- Production completion.

## Quality control

Implement:

- Incoming material inspections.
- Production quality checks.
- Finished product inspections.
- Packaging inspections.
- Appearance checks.
- Fragrance consistency records.
- Stability testing records.
- Leakage testing records.
- Retained batch samples.
- Quality approval.
- Quality rejection.
- Quarantine.
- Rework.
- Inspection attachments.
- Staff approval history.

Finished stock must become sellable only after required quality approval.

## Product recall

Implement:

- Recall initiation.
- Affected batch identification.
- Affected product identification.
- Remaining stock quarantine.
- Affected customer order identification.
- Recall reason.
- Recall notifications.
- Replacement or refund records.
- Recall resolution history.

## Manufacturing costing

Calculate:

- Fragrance oil cost.
- Alcohol cost.
- Carrier oil cost.
- Other ingredient costs.
- Bottle cost.
- Cap cost.
- Sprayer cost.
- Sticker cost.
- Box cost.
- Packaging cost.
- Labour cost.
- Manufacturing overhead.
- Wastage cost.
- Actual batch cost.
- Cost per finished unit.
- Cost per ML.

Prevent double counting of packaging, materials and overhead.

Support estimated and actual production costs separately.

# MODULE 6 — PURCHASING AND SUPPLIER MANAGEMENT

Complete supplier management for:

- Fragrance oil suppliers.
- Alcohol suppliers.
- Bottle suppliers.
- Cap suppliers.
- Packaging suppliers.
- Sticker suppliers.
- Printing suppliers.
- Other vendors.

Support:

- Supplier profiles.
- Contact information.
- GSTIN.
- Supplier addresses.
- Payment terms.
- Bank details with restricted access.
- Supplier documents.
- Supplier catalogue.
- Supplier-specific product names.
- Material mappings.
- Supplier SKU.
- Minimum order quantity.
- Lead time.
- Price history.
- Supplier ratings.
- Supplier performance.

## Supplier quotation system

Preserve the existing secure quotation functionality.

Support:

- Individual quotation requests.
- Multiple suppliers.
- Supplier-specific quotation links.
- Expiring secure links.
- Original supplier fragrance names.
- Existing reference prices displayed read-only.
- Optional new price fields.
- Optional supplier remarks.
- Unavailable item status.
- GST-inclusive or exclusive pricing.
- Price per kilogram.
- Price per litre.
- Price per unit.
- Minimum order quantities.
- Delivery charges.
- Lead time.
- Quotation validity.
- Staff review.
- Quotation approval.
- Price comparison.
- Historical supplier price tracking.

Support comparisons between suppliers such as Rannu and Fragrance Haveli without hardcoding their names into business logic.

Suppliers must never see other suppliers' prices or confidential internal information.

## Purchase workflow

Complete:

Purchase request → Supplier quotation → Price comparison → Approval → Purchase order → Goods receipt → Quality inspection → Supplier invoice → Payment → Reconciliation.

Support:

- Partial goods receipts.
- Multiple goods receipts.
- Purchase order amendments.
- Purchase cancellations.
- Purchase returns.
- Supplier credit notes.
- Supplier debit notes.
- Supplier advance payments.
- Partial payments.
- Outstanding balances.
- Payment due dates.
- Supplier payment reminders.
- Three-way matching between purchase orders, goods receipts and invoices.
- Purchase history.
- Supplier performance reports.

# MODULE 7 — WEBSITE CONTENT MANAGEMENT

Complete a comprehensive CMS for the existing SUFISILK storefront.

The Hub must manage storefront content without requiring code changes for ordinary content updates.

Implement management for:

- Homepage.
- Homepage sections.
- Hero banners.
- Promotional banners.
- Announcement bar.
- Navigation menus.
- Mega menus.
- Footer.
- Product categories.
- Product collections.
- Featured products.
- Best sellers.
- New arrivals.
- Promotional sections.
- About page.
- Contact page.
- FAQ.
- Journal.
- Blog articles.
- Legal pages.
- Privacy policy.
- Terms and conditions.
- Shipping policy.
- Return and refund policy.
- Cancellation policy.
- Customer support information.
- Fragrance Finder content.
- Website contact forms.
- Newsletter forms.

Support:

- Draft content.
- Preview.
- Scheduled publication.
- Publication approval.
- Content version history.
- Content rollback.
- Section visibility.
- Section ordering.
- Device-specific content settings where necessary.

Do not rebuild or redesign the existing storefront.

## Media Library

Complete:

- Image uploads.
- Multiple image uploads.
- Document uploads.
- Video references.
- Media categories.
- Folders.
- Search.
- Filters.
- Image preview.
- Alt text.
- Captions.
- Image dimensions.
- File sizes.
- Image optimization.
- WebP support.
- AVIF support where compatible.
- Duplicate detection.
- Media usage tracking.
- Safe media replacement.
- Deletion protection for referenced media.

Use one authoritative product image source across all storefront views.

Separate:

- Public approved website media.
- Private unpublished media.
- Confidential business documents.

Do not expose private files publicly.

If public storage restrictions remain, complete the independent media functionality and document the required configuration without stopping other development.

## Brand settings

Support:

- Primary logo.
- Light logo.
- Dark logo.
- Approved SS monogram.
- Favicon.
- Social sharing image.
- Brand colours.
- Typography.
- Website title.
- Website tagline.
- Contact information.
- Social media links.

The exact approved SUFISILK SS monogram must never be redrawn, altered or replaced automatically.

## SEO management

Implement:

- Global SEO settings.
- Page-specific SEO titles.
- Meta descriptions.
- Canonical URLs.
- Robots directives.
- Indexing controls.
- Open Graph metadata.
- Social sharing metadata.
- Product structured data.
- Organization structured data.
- Breadcrumb structured data.
- Article structured data.
- Sitemap generation readiness.
- Redirect management.
- Broken link reporting.
- URL slug management.
- Google Search Console verification settings.
- Google Analytics configuration.
- Google Merchant Center feed readiness.

Preserve storefront SEO restrictions until production launch approval.

## Website operational controls

Support:

- Maintenance mode.
- Coming soon mode.
- Scheduled announcements.
- Website contact enquiries.
- Product review moderation.
- Back-in-stock notifications.
- Search analytics.
- Searches with no results.
- Wishlist analytics.
- Conversion funnel reporting.
- Consent management.

# MODULE 8 — PACKAGING AND ARTWORK MANAGEMENT

Implement centralized packaging and sticker artwork management.

Support:

- UV stickers.
- Non-UV stickers.
- Perfume bottle labels.
- Attar bottle labels.
- Bottle packaging.
- Gift packaging.
- Shipping packaging.
- Product box artwork.
- Thank-you cards.
- Packaging inserts.
- Brand seal artwork.

Each artwork record should support:

- Product assignment.
- Variation assignment.
- Artwork category.
- Dimensions in millimetres.
- Print material.
- Print method.
- Colour information.
- Supplier.
- Artwork file.
- Preview file.
- Version history.
- Approval status.
- Approval date.
- Staff approval.
- Print instructions.
- Cost.
- Minimum order quantity.

Preserve the exact approved SS monogram and SUFISILK wordmark.

Preserve approved attar sticker templates.

Do not automatically change approved artwork designs.

Support packaging compliance checks for applicable declarations, including:

- Product identity.
- Net quantity.
- MRP.
- Batch number.
- Manufacturing information.
- Expiry or use-before information where applicable.
- Manufacturer or marketer details.
- Customer care information.
- Required warnings.
- Other applicable declarations.

Do not mark packaging legally compliant without authorized review.

# MODULE 9 — SHIPPING AND FULFILLMENT

Complete centralized fulfillment management.

## Website orders

Initially support manual courier management.

Implement:

- Courier master directory.
- Courier contact details.
- Courier account references.
- Shipping methods.
- Shipping rate tables.
- PIN code serviceability.
- COD serviceability.
- Prepaid shipping.
- Shipping restrictions.
- Package dimensions.
- Actual weight.
- Volumetric weight.
- Chargeable weight.
- AWB numbers.
- Tracking URLs.
- Shipment status.
- Manual tracking updates.
- Courier handover.
- Delivery confirmation.
- Proof of delivery.
- Failed deliveries.
- Non-delivery reports.
- Return-to-origin.
- Lost shipment claims.
- Damaged shipment claims.
- Courier invoice reconciliation.

Support configurable restrictions for alcohol-based perfumes, including surface and air shipping eligibility.

Do not assume every courier accepts perfume shipments.

## Marketplace orders

Amazon, Flipkart and Myntra orders should support their applicable marketplace-managed fulfillment and delivery workflows.

Do not force marketplace orders through the website's manual courier workflow.

Support marketplace-specific:

- Order references.
- Shipment references.
- AWB numbers.
- Fulfillment methods.
- Marketplace shipping labels.
- Dispatch deadlines.
- Handover records.
- Tracking updates.
- Delivery statuses.
- Returns.
- Settlements.

## Fulfillment workflow

Support:

Order confirmation → Stock reservation → Picking → Barcode verification → Packing → Invoice → Shipping label → Handover manifest → Dispatch → Tracking → Delivery → Settlement.

Provide partial shipment and multi-package shipment support.

# MODULE 10 — BARCODE AND PRINTING CENTRE

Create a centralized Barcode and Printing Centre.

Support:

- Internal Code128 barcodes.
- Product barcodes.
- Variation barcodes.
- Raw material barcodes.
- Material lot barcodes.
- Manufacturing batch barcodes.
- Warehouse location barcodes.
- Order barcodes.
- Packing barcodes.
- Shipment barcodes.
- Product authentication QR codes.

Support USB barcode scanners, keyboard-wedge scanners and compatible camera-based scanning.

Barcode workflows:

- Receive inventory.
- Transfer inventory.
- Count inventory.
- Issue manufacturing materials.
- Verify production batches.
- Pick orders.
- Pack orders.
- Verify shipments.
- Process returns.
- Locate products.
- Search orders.

Prevent accidental duplicate scans from creating duplicate transactions.

Use official GTIN/EAN identifiers only when legitimately assigned or approved.

Never invent GS1 identifiers.

## Printing formats

Support:

- A4 invoices.
- A5 invoices.
- 80mm thermal receipts.
- 58mm thermal receipts.
- 4 × 6-inch shipping labels.
- Configurable product label dimensions.
- Configurable barcode sticker dimensions.
- Packing slips.
- Courier manifests.
- Purchase orders.
- Delivery challans.
- Manufacturing batch labels.
- Material lot labels.

Provide:

- Print preview.
- Individual printing.
- Bulk printing.
- PDF downloads.
- Bulk PDF downloads.
- Configurable printer settings.
- Template management.
- Print history.
- Reprint controls.

Preserve the existing verified PDF layouts and receipt wrapping fixes.

Do not claim physical printer compatibility until tested with actual hardware.

# MODULE 11 — FINANCE, GST AND ACCOUNTING

Preserve the official legal information already saved.

Registered business details:

- Trade Name: SUFISILK
- Legal Name: SARFRAZ AHMAD FAROOQUI
- Proprietor: SARFRAZ AHMAD FAROOQUI
- Authorized Signatory: SARFRAZ AHMAD FAROOQUI
- GSTIN: 09AAQPF3523M2ZC
- PAN: AAQPF3523M
- Constitution: Proprietorship
- GST Registration: Regular
- State Code: 09
- State: Uttar Pradesh
- Country: India
- Currency: INR
- Timezone: Asia/Kolkata
- Financial Year: 1 April to 31 March
- GST Registration Effective Date: 15/11/2026
- GST Certificate Issue Date: 30/11/2026

Registered address:

Plot No. A 23, Kursi Road BKT, Near Scorpio Club Road, Basha, Lucknow, Uttar Pradesh - 226026, India.

Use centralized business settings.

Do not overwrite existing verified configuration or expose private documents.

## Complete remaining GST functionality

Implement:

- Approved HSN/SAC rules.
- Effective-dated GST rates.
- Inclusive and exclusive taxation.
- Commercial inclusive-price calculations.
- Cess calculations.
- Applicable GST exceptions.
- CGST.
- SGST.
- IGST.
- UTGST where applicable.
- Place-of-supply rules.
- GSTIN validation.
- B2B and B2C taxation.
- Discounts.
- Shipping taxation.
- Statutory credit notes.
- Statutory debit notes.
- Partial returns.
- Partial refunds.
- Purchase GST.
- Input tax credit eligibility.
- ITC reconciliation.
- GSTR-1 preparation.
- GSTR-3B preparation.
- GSTR-2B import and reconciliation.
- HSN-wise reports.
- GST exports.
- E-invoice readiness.
- E-way bill readiness.

Never invent tax classifications, government identifiers, approved tax rates or statutory submissions.

Require accountant approval for commercial tax rules.

Keep statutory provider integrations disabled until applicability and authorization are confirmed.

## Financial management

Implement:

- Income records.
- Expense records.
- Expense categories.
- Customer payments.
- Supplier payments.
- Accounts receivable.
- Accounts payable.
- Advance payments.
- Refunds.
- Credit notes.
- Debit notes.
- Cash accounts.
- Bank accounts.
- UPI payment records.
- Payment gateway settlements.
- Marketplace settlements.
- COD settlements.
- Bank statement imports.
- Bank reconciliation.
- Financial year management.
- Accounting period locking.
- Opening balances.
- Owner capital.
- Owner withdrawals.
- Fixed asset register.
- Financial attachments.
- Accountant access.
- Financial audit history.

Use balanced, auditable accounting transactions where full accounting is implemented.

Do not represent incomplete operational summaries as statutory financial statements.

## Profitability management

Calculate actual and estimated profitability for:

- Individual product.
- Product variation.
- Production batch.
- Customer order.
- Gift set.
- Product category.
- Website sales.
- Amazon sales.
- Flipkart sales.
- Myntra sales.
- Wholesale sales.
- POS sales.

Include:

- Revenue excluding GST.
- Manufacturing cost.
- Packaging cost.
- Product cost.
- Shipping cost.
- Payment gateway charges.
- Marketplace commission.
- Marketplace fees.
- Promotional discounts.
- Return costs.
- Refund costs.
- Advertising costs where allocated.
- Other variable costs.
- Contribution profit.
- Contribution margin.
- Gross profit.
- Fixed overhead allocation where configured.

Distinguish estimated, actual and unreconciled profitability.

Prevent double counting GST, manufacturing costs, packaging costs and refunds.

## Financial documents

Complete:

- GST invoices.
- Proforma invoices.
- Credit notes.
- Debit notes.
- Payment receipts.
- Purchase orders.
- Delivery challans.
- Supplier statements.
- Customer statements.

Preserve immutable issued document snapshots.

Use approved financial-year numbering sequences.

Never silently rewrite issued statutory documents.

# MODULE 12 — MARKETING AND CUSTOMER RETENTION

Implement centralized marketing management.

Support:

- Coupon codes.
- Percentage discounts.
- Fixed discounts.
- Product-specific discounts.
- Category-specific discounts.
- Minimum order values.
- First-order discounts.
- Quantity discounts.
- Buy X Get Y.
- Free gift rules.
- Free shipping rules.
- Scheduled promotions.
- Flash sales.
- Customer-specific offers.
- Customer group offers.
- Coupon usage limits.
- Promotion priority.
- Promotion stacking rules.

## Customer retention

Implement:

- Customer segmentation.
- Customer lifetime value.
- Repeat purchase reporting.
- Loyalty points.
- Loyalty transactions.
- Reward redemption.
- Referral programme.
- Gift cards.
- Birthday offers.
- Repeat purchase reminders.
- Back-in-stock notifications.
- Abandoned cart recovery.
- Product review requests.

Gift cards and loyalty balances must have auditable transaction histories.

Prevent duplicate redemption and unauthorized balance changes.

## Influencer and affiliate management

Support:

- Influencer profiles.
- Affiliate profiles.
- Assigned coupon codes.
- Campaign tracking.
- Sample dispatch.
- Referral links.
- Commission rules.
- Commission records.
- Campaign expenses.
- Conversion reporting.
- Campaign profitability.

Keep advanced programmes disabled until configured and approved.

# MODULE 13 — EMAIL STUDIO AND COMMUNICATION

Implement one centralized Email Studio.

Support configurable transactional email providers, including Brevo or another approved provider.

Provide:

- Provider configuration.
- Sender email settings.
- Reply-to settings.
- Email template management.
- Visual template preview.
- Brand header.
- Brand footer.
- Dynamic variables.
- Test email sending.
- Email delivery logs.
- Failed email retries.
- Email attachments.
- Template version history.

Email templates:

- Account welcome.
- Password reset branding.
- Order confirmation.
- Payment confirmation.
- GST invoice.
- Order cancellation.
- Shipping confirmation.
- Delivery confirmation.
- Refund confirmation.
- Return status.
- Customer support response.
- Supplier quotation request.
- Purchase order.
- Supplier payment reminder.
- Customer payment reminder.
- Low-stock notification.
- Manufacturing notification.
- Quality approval notification.
- Abandoned cart reminder.
- Back-in-stock notification.
- Product review request.
- Compliance renewal reminder.
- Daily business summary.

Separate transactional and marketing communications.

Respect consent and unsubscribe requirements.

Do not invent provider credentials or report emails as delivered without actual provider confirmation.

# MODULE 14 — SALES CHANNELS AND MARKETPLACE INTEGRATIONS

Complete centralized multichannel commerce architecture.

Primary channels:

- SUFISILK website.
- Amazon India.
- Flipkart.
- Myntra.
- Manual orders.
- POS.
- Wholesale.

Future optional channels:

- Meesho.
- AJIO.
- Nykaa.
- Other marketplaces.

Do not spend excessive development effort implementing unapproved future marketplace-specific integrations.

Create reusable integration services.

## Channel management

Support:

- Channel account configuration.
- Channel status.
- Channel-specific product mappings.
- Marketplace listing identifiers.
- Marketplace SKU mappings.
- Channel-specific product titles.
- Channel-specific descriptions.
- Channel-specific images.
- Channel-specific pricing.
- Channel-specific stock allocation.
- Channel-specific fees.
- Channel-specific fulfillment rules.
- Listing publication status.
- Listing approval status.

## Marketplace operations

Implement architecture for:

- Product listing submission.
- Listing updates.
- Price synchronization.
- Inventory synchronization.
- Order imports.
- Order acknowledgement.
- Shipment processing.
- Tracking synchronization.
- Cancellation synchronization.
- Return synchronization.
- Settlement imports.
- Commission reconciliation.
- Marketplace tax records.
- TCS records.
- Applicable TDS records.
- Profitability reporting.

Support CSV and Excel-based manual import/export workflows when direct API access is unavailable.

## Integration reliability

Provide:

- Secure credential configuration.
- Connection validation.
- Webhook verification.
- Synchronization logs.
- Last synchronization time.
- Failed synchronization records.
- Retry controls.
- Duplicate event prevention.
- Rate-limit handling.
- API error handling.
- Reconciliation tools.
- Manual synchronization controls.

Never fabricate successful marketplace connections.

Actual live integrations depend on approved seller accounts, API availability, permissions and credentials.

Continue all independent development without waiting for these external inputs.

# MODULE 15 — REPORTS AND BUSINESS INTELLIGENCE

Create a comprehensive reporting centre.

Reports should support date ranges, warehouses, products, variations, suppliers, customers, staff and sales channels.

## Sales reports

- Sales by date.
- Sales by product.
- Sales by variation.
- Sales by category.
- Sales by channel.
- Sales by customer.
- Sales by staff.
- Sales by location.
- Average order value.
- Repeat purchase rate.
- Best-selling products.
- Slow-selling products.
- Returns and refunds.

## Inventory reports

- Current stock.
- Stock valuation.
- Stock movement.
- Reserved stock.
- Available stock.
- Low stock.
- Expiring stock.
- Expired stock.
- Damaged stock.
- Dead stock.
- Warehouse stock.
- Lot traceability.

## Manufacturing reports

- Production output.
- Production costs.
- Material consumption.
- Expected vs actual yield.
- Wastage.
- Batch profitability.
- Quality rejection.
- Production capacity.

## Purchasing reports

- Purchases by supplier.
- Supplier price comparison.
- Supplier price history.
- Outstanding purchase orders.
- Supplier payment balances.
- Supplier performance.
- Purchase returns.

## Financial reports

- Revenue.
- Expenses.
- Gross profit.
- Contribution profit.
- Profit and loss where accounting completeness permits.
- Receivables.
- Payables.
- Cash flow.
- GST summaries.
- Marketplace settlements.
- COD reconciliation.
- Bank reconciliation.

## Marketing reports

- Coupon performance.
- Promotion performance.
- Campaign ROI.
- Customer acquisition.
- Customer retention.
- Loyalty activity.
- Affiliate performance.
- Influencer performance.
- Abandoned cart recovery.

Support:

- CSV exports.
- Excel exports.
- PDF exports where appropriate.
- Printable reports.
- Saved filters.
- Permission-controlled financial exports.

# MODULE 16 — AUTOMATION CENTRE AND BACKGROUND JOBS

The existing dashboard previously reported background jobs as unavailable.

Implement reliable server-side background processing.

Do not depend on an administrator keeping the browser open.

Support scheduled and event-driven jobs for:

- Low-stock alerts.
- Purchase suggestions.
- Material expiry alerts.
- Maturation reminders.
- Quality approval reminders.
- Supplier payment reminders.
- Customer payment reminders.
- Order confirmation emails.
- Invoice emails.
- Shipping notifications.
- Delivery notifications.
- Abandoned cart recovery.
- Product review requests.
- Back-in-stock notifications.
- Scheduled promotions.
- Scheduled content publication.
- Marketplace order synchronization.
- Marketplace stock synchronization.
- Marketplace price synchronization.
- Marketplace settlement imports.
- Compliance expiry reminders.
- Daily business summaries.
- Backup verification notifications.

Use appropriate server-side scheduling, durable database-backed job queues and backend functions.

Provide:

- Job name.
- Job category.
- Enabled status.
- Schedule.
- Trigger type.
- Last execution.
- Next execution.
- Execution status.
- Execution duration.
- Error logs.
- Retry count.
- Manual execution.
- Pause and resume.
- Failed job recovery.
- Failure notifications.

Implement idempotency, concurrency protection and duplicate prevention.

Do not create fake successful background job records.

# MODULE 17 — COMPLIANCE AND DOCUMENT CENTRE

Create a centralized private Compliance Centre.

Support:

- GST registration certificate.
- Business registration documents.
- Manufacturing licences.
- Trademark documents.
- Legal Metrology records.
- Supplier IFRA certificates.
- Safety Data Sheets.
- Certificates of Analysis.
- Ingredient declarations.
- Allergen declarations.
- Product safety documentation.
- Packaging compliance records.
- Supplier agreements.
- Courier agreements.
- Marketplace agreements.
- Insurance documents.
- Bank documents.
- Staff documents.

Provide:

- Document categories.
- Document reference numbers.
- Issue dates.
- Expiry dates.
- Renewal dates.
- Version history.
- Approval status.
- Verification status.
- Private attachments.
- Staff permissions.
- Renewal reminders.
- Related product records.
- Related supplier records.
- Related manufacturing batches.

Preserve the actual GST certificate already stored privately.

Uploading a document must not automatically mark it legally verified.

Support product-specific compliance checklists before publication and commercial production.

Actual legal requirements and approvals must remain configurable according to professional regulatory advice.

# MODULE 18 — ADMINISTRATION AND BUSINESS SETTINGS

Complete centralized administration.

## Business settings

Support:

- General business information.
- Legal information.
- GST settings.
- Registered address.
- Billing address.
- Dispatch addresses.
- Warehouse addresses.
- Contact details.
- Bank accounts.
- UPI details.
- Payment methods.
- Financial year.
- Currency.
- Timezone.
- Measurement units.
- Document numbering.
- Invoice settings.
- Printing settings.
- Brand settings.
- Email settings.
- Notification settings.
- Integration settings.
- Shipping settings.

Do not invent missing business information.

## Staff management

Support:

- Staff invitations.
- Staff profiles.
- Staff roles.
- Custom permissions.
- Account activation.
- Account suspension.
- Password reset.
- Two-factor authentication.
- Session management.
- Login activity.
- Staff activity logs.
- Warehouse access restrictions.
- Financial access restrictions.
- Manufacturing formula restrictions.
- Supplier cost restrictions.

Support appropriate roles for:

- Super Admin.
- Administrator.
- Sales Manager.
- Sales Staff.
- Inventory Manager.
- Warehouse Staff.
- Manufacturing Manager.
- Production Staff.
- Quality Controller.
- Purchasing Manager.
- Finance Manager.
- Accountant.
- Website Content Manager.
- SEO Manager.
- Marketing Manager.
- Customer Support Staff.
- Viewer.

Reuse existing roles and permissions instead of duplicating them.

Implement server-side authorization for all sensitive operations.

Hiding navigation items is not sufficient security.

## Audit logs

Record:

- Staff identity.
- Action.
- Record type.
- Record identifier.
- Previous value where appropriate.
- New value where appropriate.
- Timestamp.
- Approval information.
- Relevant request metadata.

Protect audit logs against unauthorized editing or deletion.

Do not log passwords, API secrets or sensitive payment credentials.

# MODULE 19 — SECURITY, BACKUPS AND SYSTEM HEALTH

Complete production-grade security controls.

Implement or verify:

- Supabase Row Level Security.
- Server-side permission checks.
- Least-privilege access.
- Secure authentication.
- Two-factor authentication readiness.
- Secure password reset.
- Session expiration.
- Account suspension enforcement.
- Rate limiting.
- Input validation.
- File upload validation.
- File size restrictions.
- Secure private document access.
- Signed URLs where appropriate.
- Secure webhook verification.
- Integration credential protection.
- Secret management.
- Protection against unauthorized direct API access.
- SQL injection prevention.
- Cross-site scripting prevention.
- CSRF protection where applicable.
- Duplicate transaction prevention.
- Sensitive operation approval.
- Customer privacy controls.

Do not expose service-role keys or private integration credentials to frontend code.

Preserve the previously resolved privileged-function security fixes.

Leaked-password protection remains an external configuration requirement if unavailable to the application.

## Backup and recovery

Implement or document verified operational procedures for:

- Database backups.
- Storage backups.
- Backup schedules.
- Backup status.
- Backup retention.
- Backup restoration testing.
- Disaster recovery.
- Database migration recovery.
- Application rollback.
- Git release checkpoints.
- Recovery instructions.

Do not report backups as verified unless actual evidence exists.

## System Health

Provide:

- Application status.
- Database connection.
- Authentication status.
- Database migration status.
- Permission status.
- RLS status.
- Storage status.
- Background job status.
- Backup status.
- Email provider status.
- Payment provider status.
- Marketplace status.
- Webhook status.
- Error logs.
- Application version.
- Git checkpoint.
- Deployment information.

Clearly distinguish verified, unavailable, unconfigured, failed and not-tested states.

# MODULE 20 — USER EXPERIENCE AND APPLICATION QUALITY

Improve the entire Hub consistently.

Requirements:

- Professional enterprise dashboard design.
- Existing SUFISILK branding.
- Responsive desktop interface.
- Tablet compatibility.
- Mobile compatibility.
- Collapsible sidebar.
- Persistent navigation state.
- Global search.
- Keyboard shortcuts.
- Breadcrumb navigation.
- Dark mode.
- Light mode.
- Accessible form labels.
- Keyboard navigation.
- Visible focus states.
- Appropriate contrast.
- Responsive tables.
- Pagination.
- Sorting.
- Filtering.
- Saved filters where useful.
- Bulk actions.
- Loading indicators.
- Skeleton states.
- Empty states.
- Error states.
- Success notifications.
- Confirmation dialogs.
- Unsaved-change protection.
- Duplicate submission prevention.
- Form validation.
- Clear error messages.

Use reusable shared components.

Avoid inconsistent table designs, repeated forms and unnecessary page duplication.

Global search should support permitted records such as products, SKUs, barcodes, customers, orders, suppliers, invoices and production batches.

Optimize performance using:

- Server-side pagination.
- Efficient database queries.
- Appropriate database indexes.
- Route-level code splitting.
- Lazy loading.
- Query caching.
- Controlled cache invalidation.
- Optimized media.
- Minimal unnecessary re-rendering.

Do not load entire large database tables into the browser.

# MODULE 21 — STOREFRONT INTEGRATION READINESS

Prepare secure integration with the existing SUFISILK storefront.

The Business Hub must eventually control:

- Published products.
- Product variations.
- Approved prices.
- Available stock.
- Categories.
- Collections.
- Product images.
- Homepage content.
- Menus.
- Banners.
- Journal content.
- SEO metadata.
- Promotions.
- Coupons.
- Shipping configuration.
- Customer accounts.
- Orders.
- Payments.
- Returns.
- Reviews.
- Customer enquiries.

Implement secure integration contracts for:

- Public product catalogue.
- Product details.
- Product availability.
- Public pricing.
- Website content.
- Customer registration.
- Customer authentication.
- Cart validation.
- Checkout validation.
- Order creation.
- Inventory reservation.
- Payment verification.
- Order tracking.
- Customer order history.
- Return requests.
- Review submissions.
- Contact enquiries.

Public APIs must expose only approved public information.

Never expose:

- Supplier identities and prices.
- Confidential formulations.
- Manufacturing costs.
- Staff information.
- Internal financial records.
- Private compliance documents.
- Integration credentials.
- Unpublished products.

Prepare catalogue reconciliation and import tools for the existing storefront products.

The existing storefront contains demonstration catalogue data.

Do not automatically publish or treat demonstration products as approved commercial products.

Do not connect or modify the production storefront until explicit approval.

# MODULE 22 — TESTING AND ACCEPTANCE

Perform meaningful consolidated testing.

Do not spend excessive credits repeatedly running unchanged tests after every small modification.

Run appropriate focused tests during development and full consolidated tests at meaningful checkpoints.

## Functional testing

Verify complete workflows:

1. Supplier registration.
2. Supplier quotation request.
3. Supplier quotation submission.
4. Price comparison.
5. Purchase approval.
6. Purchase order.
7. Goods receipt.
8. Material lot creation.
9. Quality inspection.
10. Raw material inventory.
11. Formulation selection.
12. Production planning.
13. Manufacturing.
14. Maturation.
15. Filling and packaging.
16. Quality approval.
17. Finished inventory.
18. Product costing.
19. Product approval.
20. Product publication readiness.
21. Manual order.
22. Inventory reservation.
23. Payment recording.
24. Barcode picking.
25. Barcode packing.
26. Invoice generation.
27. Shipping label generation.
28. Courier handover.
29. Dispatch.
30. Delivery.
31. COD reconciliation.
32. Returns.
33. Refunds.
34. Financial reconciliation.
35. Profitability reporting.

Also verify:

- Gift set inventory deductions.
- Concurrent stock reservations.
- Duplicate webhook prevention.
- Supplier link security.
- Staff permission restrictions.
- Unauthorized API requests.
- Private document access.
- Excel import accuracy.
- Import rollback.
- GST calculations.
- Historical invoice integrity.
- PDF downloads.
- Background job retries.
- Email template rendering.
- Marketplace import validation.
- Customer privacy controls.

## Browser and device testing

Test representative pages at:

- 320px.
- 360px.
- 390px.
- 768px.
- 1024px.
- 1280px.
- 1440px.
- 1920px.

Check:

- Horizontal overflow.
- Navigation.
- Dialogs.
- Forms.
- Tables.
- Dropdowns.
- Date pickers.
- Barcode interfaces.
- Print previews.
- Keyboard accessibility.
- Focus management.
- Error handling.

## Production build verification

Require:

- Successful production build.
- Successful TypeScript compilation.
- No unresolved critical errors.
- No broken routes.
- No unauthorized public access.
- No fabricated successful integrations.
- No production demonstration records.

Do not create unnecessary dummy files such as src/pages/Index.tsx, src/pages/NotFound.tsx or src/main.tsx merely to satisfy outdated diagnostic references.

Inspect the actual application framework and source structure.

If a genuine build error exists, correct its actual cause.

# MODULE 23 — HOSTINGER DEPLOYMENT READINESS

The Business Hub will eventually be hosted on Hostinger through GitHub.

Prepare portability without deploying.

Ensure:

- Reproducible production build.
- Correct package.json scripts.
- Dependency lockfile.
- Documented Node.js requirements.
- Environment variable documentation.
- Safe example environment file.
- No committed secrets.
- Correct production routing.
- Deep-link refresh support.
- Authentication callback configuration.
- Password reset callback configuration.
- Appropriate cache configuration.
- Secure production headers.
- Git-based deployment readiness.
- Database migration instructions.
- Application rollback instructions.

Do not assume the application uses a conventional Vite static build if the actual framework differs.

Document the actual framework, build command, output directory and runtime requirements.

Do not configure Hostinger, change DNS or deploy the application at this stage.

# MODULE 24 — DEVELOPMENT EXECUTION RULES

This is a consolidated application completion instruction.

Do not divide this work into numerous new user-facing development phases.

Do not stop after completing GST, purchasing, inventory or any individual module.

Work through the entire remaining application scope.

Prioritize:

1. Core business transaction integrity.
2. Complete purchasing and inventory.
3. Manufacturing and quality control.
4. Catalogue and packaging.
5. Sales and fulfillment.
6. Finance and GST.
7. Website CMS.
8. Marketing and communication.
9. Marketplace integration services.
10. Automation.
11. Administration and security.
12. Storefront integration readiness.
13. Consolidated testing.

Reuse existing implementations.

Do not recreate working database tables, pages, services or business logic.

Before implementing a feature, check whether it already exists and complete or improve it instead of duplicating it.

Keep one persistent implementation checklist.

Classify every requirement as:

- Implemented and verified.
- Implemented but not fully verified.
- Partially implemented.
- Not implemented.
- External authorization required.
- External business information required.
- Deferred with reason.

Do not repeatedly ask for clarification about information that can be configured later.

If an external dependency blocks one feature, continue implementing independent functionality.

Never invent:

- Business information.
- Bank details.
- API credentials.
- Tax rates.
- Legal approvals.
- Government identifiers.
- Marketplace connections.
- Payment confirmations.
- Successful email deliveries.
- Backup verification.
- Test results.
- Production transactions.

Save recoverable Git checkpoints at meaningful milestones.

Do not spend unnecessary credits on:

- Repeated foundation audits.
- Rewriting existing documentation.
- Repeating completed work.
- Excessive progress narration.
- Unnecessary redesigns.
- Creating duplicate modules.
- Repeatedly asking for external credentials.
- Testing unchanged functionality after every minor edit.

Prioritize implementation over documentation.

Do not deploy production changes.

Do not modify the production storefront.

Do not insert demonstration records into the production database.

Do not issue real commercial invoices during testing.

Continue until all remaining authorized functionality is implemented or an unavoidable platform execution limit is reached.

# MODULE 25 — FINAL CONSOLIDATED COMPLETION REPORT

At the end, provide one consolidated report containing:

## Application status

- Completed modules.
- Partially completed modules.
- Unimplemented modules.
- Verified operational workflows.
- Remaining implementation tasks.

## Testing status

- Total automated tests.
- Passing tests.
- Failing tests.
- SQL integration tests.
- Browser tests.
- Responsive checks.
- Security checks.
- Production build status.
- TypeScript compilation status.

## External dependencies

Identify only genuine external requirements, including:

- Accountant approvals.
- Missing legal information.
- Bank details.
- Payment provider credentials.
- Marketplace credentials.
- Courier authorization.
- Email provider authorization.
- Public media configuration.
- Physical printer testing.
- Authenticated staff acceptance testing.
- Backup restoration verification.

## Deployment readiness

Report:

- Actual application framework.
- Production build command.
- Production runtime requirements.
- Environment variables required.
- GitHub deployment readiness.
- Hostinger compatibility requirements.
- Database migration status.
- Latest Git checkpoint.

Do not declare the application complete merely because the build passes.

Do not declare production readiness while critical functionality remains unimplemented or unverified.

The objective is to complete the entire SUFISILK Business Hub, not another isolated milestone.

Start implementation immediately and continue with the maximum remaining authorized functionality.