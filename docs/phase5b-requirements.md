# SUFISILK Business Hub — Phase 5B: Complete Core Business Operations

## 1. Project objective

Continue developing the existing SUFISILK Business Hub application.

Do not create a new application, redesign the existing administrative interface, create a duplicate database or restart the project.

We are consolidating the development roadmap into four major phases:

- Phase 5A: Existing application foundation.
- Phase 5B: Complete core business operations.
- Phase 6: Complete sales, fulfillment, marketplace and business management.
- Phase 7: Security, testing and production launch.

Complete Phase 5B in this development cycle. Work through its internal milestones sequentially, without requiring separate prompts for every module.

The objective is to implement real, functional, database-connected business operations, not demonstration pages, placeholder buttons or static interfaces.

## 2. Preserve the existing architecture

The existing project architecture must remain:

- Customer-facing storefront: https://sufisilk.com
- Private Business Hub: https://hub.sufisilk.com
- Central backend: Existing authorized SUFISILK Supabase project.
- Storefront repository: yourtechexpert/sufisilk.
- Business Hub repository: Existing dedicated Hub repository.
- Currency: INR.
- Time zone: Asia/Kolkata.
- Primary market: India.

The storefront and Business Hub must remain separate applications with a single authoritative business database.

Do not create another Supabase project.

Do not enable Lovable Cloud as an alternative database without explicit authorization.

Do not create a second administration system inside the storefront.

Do not expose internal supplier, manufacturing, financial or staff information through public storefront APIs.

Preserve the existing storefront checkpoint e62090c and all subsequent approved changes.

## 3. Audit the existing implementation first

Before making changes, inspect the complete existing Business Hub project, including:

- Application architecture.
- Existing routes and navigation.
- Components and design system.
- Authentication implementation.
- Database connection configuration.
- Supabase migrations.
- Existing database types.
- Staff management implementation.
- Role and permission system.
- Existing API services.
- Environment variables.
- Error handling.
- Existing tests.
- Responsive layouts.
- Light and dark mode.

The current dashboard reports:

- Application running.
- Database connection awaiting authorization.
- Staff authentication unavailable.
- Foundation migration pending review.
- Catalogue not migrated.
- Inventory not connected.
- Storefront not connected.
- Marketplace integrations not connected.

Verify these statuses against the actual implementation.

Identify which components are functional, partially implemented, placeholders or missing.

Reuse all existing working components.

Do not replace functional code unnecessarily.

Create a recoverable Git checkpoint before substantial changes.

## 4. Connect the existing Supabase database

This is the first mandatory implementation priority.

Connect the Hub to the existing authorized SUFISILK Supabase project.

If access or authorization is missing, clearly identify:

- Which Supabase project must be connected.
- Which permissions are required.
- Which configuration values are missing.
- Which migrations require approval.
- The exact steps the owner must complete.

Never request database passwords or service-role secrets through public application interfaces.

Do not silently connect to another database.

Before applying migrations:

- Inspect existing tables, functions, policies and relationships.
- Identify overlapping schemas.
- Reuse existing compatible tables.
- Prepare additive, version-controlled migrations.
- Identify potential conflicts and data-loss risks.
- Prepare rollback and recovery instructions.
- Obtain approval before destructive changes.

Use the existing Supabase authentication, PostgreSQL database, storage and appropriate server-side functions.

Implement generated TypeScript database types.

Ensure database configuration is separated correctly between development, staging and production.

If authorization remains unavailable, continue preparing safe implementation code and migrations, but clearly report database-dependent functionality as unverified.

## 5. Complete authentication and administration

Make the Business Hub a secure private application.

Implement and verify:

- Staff login.
- Logout.
- Forgot password.
- Reset password.
- Change password.
- Staff invitation.
- Account activation.
- Account suspension.
- Session expiration.
- Secure session management.
- Two-factor authentication using supported Supabase MFA functionality.
- Staff profile management.
- Role management.
- Custom permissions.
- Login activity.
- Security activity logs.
- Active session management.
- Staff account recovery.

Disable public staff registration.

Only authorized administrators should be able to invite staff.

Implement secure initial Super Admin provisioning without hardcoded credentials or publicly accessible setup routes.

Support the following roles:

- Super Admin.
- Administrator.
- Product Manager.
- Inventory Manager.
- Production Manager.
- Procurement Manager.
- Order Manager.
- Marketplace Manager.
- Finance Manager.
- Marketing Manager.
- Content Editor.
- SEO Manager.
- Customer Support.
- Viewer.

Allow custom roles and granular permissions.

Permissions must support viewing, creating, editing, deleting, approving, publishing, printing and exporting.

Enforce permissions at the database and server level, not only by hiding navigation items.

Prevent removal or suspension of the final active Super Admin.

Maintain a complete audit trail of sensitive administrative actions.

## 6. Preserve and complete the existing navigation

Retain the existing sidebar groups:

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

Do not create duplicate top-level sections.

Organize related functionality using submenu items and contextual tabs.

For Phase 5B, make the following sections fully functional:

- Overview.
- Catalog.
- Inventory.
- Manufacturing.
- Purchasing.
- Website.
- Administration.

Prepare the required shared data models and integration contracts for Sales, Marketing, Sales Channels, Finance and Reports without falsely representing unimplemented Phase 6 functionality as complete.

Replace outdated phase references throughout the application.

Do not display unnecessary development phase labels in the final production interface.

## 7. Complete product catalogue management

Build a complete product information management system.

The initial commercial product collection will contain:

- 30 perfumes.
- 10 attars.
- Gift sets and combos.

Perfume sizes:

- 50 ML.
- 100 ML.

Attar sizes:

- 3 ML.
- 6 ML.
- 12 ML.

Support future product types and configurable variation attributes without database redesign.

### Product information

Each product must support:

- Product ID.
- SUFISILK product name.
- Internal product name.
- Original supplier fragrance name.
- Product slug.
- Product type.
- Category.
- Subcategories.
- Collections.
- Gender classification.
- Fragrance family.
- Short description.
- Full description.
- Top notes.
- Middle notes.
- Base notes.
- Ingredients.
- Concentration.
- Usage instructions.
- Safety instructions.
- Storage instructions.
- Country of origin.
- Manufacturer details.
- Legal declarations.
- Product status.
- Publication date.
- Featured product status.
- Best-seller status.
- New arrival status.
- Related products.
- Product tags.
- Internal notes.

### Product variations

Every sellable variation must support:

- Unique variation ID.
- SKU.
- Internal barcode.
- Retail GTIN, where applicable.
- Bottle size.
- MRP.
- Selling price.
- Wholesale price.
- Manufacturing cost.
- Tax classification.
- HSN code.
- Weight.
- Package dimensions.
- Available inventory.
- Reserved inventory.
- Reorder threshold.
- Variation-specific images where necessary.
- Active or inactive status.

Use exact decimal or integer minor-unit monetary calculations.

Do not use floating-point arithmetic for financial totals.

### Product management features

Implement:

- Add, edit, duplicate and archive products.
- Bulk editing.
- Bulk pricing updates.
- Bulk category assignment.
- Bulk publication.
- Product search.
- Advanced filters.
- Sorting.
- Pagination.
- Product previews.
- CSV and Excel import/export.
- Import validation.
- Duplicate SKU and barcode prevention.
- Product revision history.
- Product change audit logs.

Do not permanently delete products referenced by orders, batches or inventory transactions.

## 8. Migrate the existing storefront catalogue

Inspect the existing storefront data structure and approved product content.

The storefront previously contained 48 products and 103 size variations. Treat these as the previous storefront catalogue baseline, not automatically as the final commercial collection.

Create a safe migration process that:

- Preserves existing product IDs or maintains stable ID mappings.
- Preserves product slugs and URLs.
- Preserves categories and collections.
- Preserves existing product descriptions.
- Preserves image relationships.
- Preserves fragrance notes.
- Preserves existing SEO metadata.
- Preserves product variation information.
- Identifies duplicate products.
- Identifies missing information.
- Produces a migration reconciliation report.

Allow the final approved 30 perfumes, 10 attars and gift sets to be imported or selected without hardcoding unapproved product names, prices or supplier mappings.

Do not delete existing products automatically.

Keep unapproved products in draft or inactive status.

Do not publish demo products, placeholder images or unapproved prices.

## 9. Product SKU and barcode system

Implement a centralized SKU and barcode management system.

Use configurable SKU generation rules.

Suggested SKU examples:

- SS-PER-001-050
- SS-PER-001-100
- SS-ATT-001-003
- SS-ATT-001-006
- SS-ATT-001-012
- SS-GFT-001

These are proposed formats. Existing approved SKUs must not be overwritten.

Support:

- Automatic SKU generation.
- Manual SKU assignment.
- Unique SKU validation.
- Internal Code 128 barcodes.
- Retail GTIN/EAN-13 storage.
- GTIN checksum validation.
- Batch barcodes.
- Raw material barcodes.
- Warehouse location barcodes.
- Internal QR codes.
- Barcode image generation.
- Barcode search.
- USB and Bluetooth barcode scanners operating as keyboard input.
- Camera-based scanning where supported.
- Manual barcode entry.

Never generate unauthorized retail GTINs and present them as officially registered identifiers.

Allow internal barcodes to operate independently of retail GTINs.

## 10. Complete supplier management

Build a comprehensive supplier management module.

Support fragrance oil suppliers, bottle suppliers, packaging suppliers, perfume base suppliers and other material suppliers.

The initial known fragrance suppliers include Rannu and Fragrance Haveli.

Do not invent their prices or contact information.

### Supplier records

Support:

- Supplier name.
- Business name.
- Contact person.
- Phone.
- WhatsApp.
- Email.
- Address.
- GSTIN.
- PAN where necessary.
- Supplier category.
- Payment terms.
- Lead time.
- Minimum order quantity.
- Supplier rating.
- Internal notes.
- Active status.
- Supporting documents.

### Supplier fragrance catalogue

Allow the same fragrance or raw material to be associated with multiple suppliers.

Store:

- Original fragrance name.
- Supplier-specific product code.
- Fragrance grade.
- Supplier.
- Price per kilogram.
- Price per gram.
- Alternative purchase units.
- GST inclusion status.
- Minimum order quantity.
- Availability.
- Quotation date.
- Quotation validity.
- Price history.
- Sample approval status.
- Quality notes.
- Supporting documents.

Create a supplier comparison table showing all available suppliers for the same fragrance.

Highlight the lowest comparable price without automatically selecting that supplier.

Compare prices using normalized units and clearly identify whether tax and delivery charges are included.

## 11. Supplier quotation management

Implement a request-for-quotation system.

Allow administrators to:

- Select multiple fragrance oils and materials.
- Generate supplier-specific quotation requests.
- Include original supplier fragrance names.
- Include previously recorded prices as read-only reference values.
- Request missing or revised prices.
- Generate secure supplier quotation links.
- Allow suppliers to enter prices without a staff account.
- Allow optional remarks.
- Allow unavailable products to be marked N/A.
- Set link expiration.
- Revoke quotation links.
- Review and approve submitted quotations.
- Compare quotations from multiple suppliers.
- Convert approved quotations into purchase orders.

Do not expose other suppliers' prices through supplier quotation links.

Allow quotation export to PDF, CSV and Excel.

## 12. Complete purchasing and procurement

Implement the complete purchasing lifecycle:

Purchase requirement → Supplier quotation → Purchase approval → Purchase order → Goods received → Quality inspection → Inventory update → Supplier invoice → Payment record.

Support:

- Purchase requests.
- Purchase orders.
- Purchase order numbering.
- Multiple items per purchase order.
- Quantity and unit conversion.
- Tax calculation.
- Shipping charges.
- Discounts.
- Advance payments.
- Partial deliveries.
- Goods receipt notes.
- Supplier invoices.
- Purchase returns.
- Damaged goods.
- Rejected goods.
- Outstanding balances.
- Purchase order PDF generation.
- Purchase order printing.
- Purchase history.

Use transactional operations when receiving stock.

Prevent duplicate goods receipt processing.

Maintain an audit trail for quantity and cost adjustments.

## 13. Raw material management

Create a complete raw material catalogue.

Support:

- Fragrance oils.
- Perfume bases.
- Alcohol or solvents.
- Attar carrier oils.
- Bottles.
- Caps.
- Sprayers.
- Roll-on components.
- Stickers.
- Labels.
- Boxes.
- Packaging seals.
- Shrink wraps.
- Shipping boxes.
- Protective packaging.
- Other consumables.

Each material should support:

- Material code.
- Internal barcode.
- Category.
- Purchase unit.
- Stock unit.
- Conversion rules.
- Supplier relationships.
- Purchase cost.
- Current stock.
- Reserved stock.
- Available stock.
- Reorder level.
- Warehouse location.
- Supplier batch number.
- Internal batch number.
- Received date.
- Expiry or retest date where applicable.
- Quality status.
- Safety documents.

Support kilograms, grams, litres, millilitres, pieces, packs and boxes.

Do not assume that one kilogram of fragrance oil equals one litre.

Allow material-specific density and conversion values where mass-to-volume conversion is necessary.

## 14. Manufacturing and formulation management

Build a lightweight manufacturing ERP specifically for SUFISILK fragrances.

### Formulation management

Create a private formulation system supporting:

- Formulation name.
- Associated product.
- Formula version.
- Fragrance concentration.
- Ingredient list.
- Ingredient quantity.
- Measurement units.
- Density where applicable.
- Target batch quantity.
- Expected yield.
- Expected wastage.
- Maturation requirements.
- Production instructions.
- Quality requirements.
- Approval status.
- Formula revision history.

Formulations must be private and accessible only to authorized staff.

Do not expose formulations to customers, suppliers or public APIs.

Support configurable production formulas for perfumes and attars.

Do not hardcode a single fragrance concentration for every product.

### Bill of materials

Create a bill of materials for each finished product variation.

Include:

- Fragrance oil.
- Perfume base or carrier.
- Bottle.
- Cap.
- Sprayer or roll-on component.
- Sticker.
- Box.
- Packaging seal.
- Other consumables.
- Labour allocation.
- Expected wastage.
- Manufacturing overhead.

Allow different bills of materials for different bottle sizes.

### Production batches

Implement:

- Production planning.
- Batch creation.
- Unique batch numbers.
- Formula selection.
- Formula version locking.
- Raw material reservation.
- Actual material consumption.
- Production start date.
- Production completion date.
- Maturation tracking.
- Filling and bottling.
- Packaging.
- Actual yield.
- Wastage recording.
- Rejected units.
- Quality inspection.
- Batch approval.
- Finished product stock transfer.

Use a controlled batch lifecycle:

Draft → Planned → Materials Reserved → In Production → Maturation → Filling → Quality Inspection → Approved → Completed.

Allow appropriate cancellation and rejection workflows.

Prevent duplicate stock transfers.

Completed batches must not be silently editable.

Corrections must create traceable adjustment transactions.

### Batch traceability

Allow authorized staff to trace:

- Which supplier supplied each raw material.
- Which raw material lot was consumed.
- Which formulation version was used.
- Which production batch was created.
- Which finished product variations came from that batch.
- Which orders eventually received products from that batch.

Prepare support for product recalls and batch quarantine.

## 15. Automatic manufacturing cost calculator

Implement real product costing.

Calculate costs from:

- Fragrance oil consumption.
- Perfume base or carrier consumption.
- Bottle cost.
- Cap cost.
- Sprayer cost.
- Sticker cost.
- Box cost.
- Packaging seal cost.
- Labour.
- Wastage.
- Manufacturing overhead.
- Other production expenses.

Support estimated cost and actual batch cost.

Show:

- Total batch cost.
- Cost per finished bottle.
- Cost per millilitre.
- Manufacturing cost per variation.
- Selling price excluding GST.
- Gross profit.
- Gross profit margin.
- Estimated marketplace fees.
- Estimated shipping cost.
- Estimated contribution profit.
- Break-even selling price.

Keep estimated marketplace costs separate from actual financial transactions.

Store historical batch costs so future supplier price changes do not alter historical production costs.

Allow pricing recommendations but never change selling prices automatically without authorization.

## 16. Complete inventory and warehouse management

Implement one centralized inventory system for raw materials and finished products.

Support:

- Multiple warehouses.
- Storage locations.
- Opening stock.
- Available stock.
- Reserved stock.
- Incoming stock.
- Damaged stock.
- Quarantined stock.
- Expired stock.
- Finished product stock.
- Raw material stock.
- Stock transfers.
- Stock adjustments.
- Physical stock counts.
- Stock reconciliation.
- Low-stock notifications.
- Reorder suggestions.
- Batch-level stock tracking.
- Inventory valuation.

Maintain an append-only inventory movement ledger.

Every stock change must have:

- Transaction ID.
- Product or material ID.
- Quantity.
- Unit.
- Warehouse.
- Batch where applicable.
- Movement type.
- Source reference.
- Responsible staff member.
- Timestamp.
- Reason.

Do not directly overwrite inventory quantities without recording an adjustment.

Use atomic database transactions for stock reservation, consumption, transfer and release.

Prevent negative stock by default.

Prepare concurrency-safe inventory reservation for future website and marketplace orders.

Support FIFO or FEFO batch selection where appropriate.

Implement stock movement search, filters and exports.

## 17. Barcode scanning and printing centre

Create a centralized printing centre within Inventory, with contextual print actions throughout the Hub.

Support:

- Product barcode labels.
- Raw material labels.
- Batch labels.
- Warehouse location labels.
- Purchase orders.
- Goods receipt notes.
- Production batch sheets.
- Quality inspection sheets.
- Product identification labels.
- Inventory count sheets.

Prepare reusable printing components for future:

- Order barcodes.
- GST invoices.
- Packing slips.
- Shipping labels.
- Return labels.
- Courier manifests.

Support:

- A4.
- A5.
- 4 × 6-inch shipping labels.
- Custom thermal label sizes.
- Millimetre-based dimensions.
- Configurable margins.
- Print preview.
- PDF download.
- Individual printing.
- Bulk printing.
- Configurable number of copies.
- Label sheets.
- Barcode scanner verification.

Use print-specific CSS so navigation, headers and unnecessary controls are excluded from printed documents.

Ensure barcodes remain scannable after printing.

Do not claim direct silent thermal printing works from a normal browser without a supported local printing integration.

### SUFISILK product stickers

Create a media and print-template system for approved perfume and attar stickers.

Allow approved artwork uploads and product/variation assignments.

Preserve the original SUFISILK SS monogram and approved wordmark.

Never redraw, regenerate or alter the approved monogram.

Support UV and non-UV sticker artwork.

Allow configurable physical sticker dimensions.

Do not automatically modify approved artwork or add unauthorized design elements.

## 18. Complete website CMS

Create a centralized website content management system within the existing Website menu.

The Hub must become the authoritative source of website content.

Support management of:

- Homepage sections.
- Announcement bars.
- Hero banners.
- Promotional banners.
- Navigation menus.
- Mega menus.
- Mobile menus.
- Product collections.
- Featured products.
- Best sellers.
- New arrivals.
- Gift sets.
- Fragrance Finder content.
- FAQs.
- About page.
- Contact page.
- Journal articles.
- Legal pages.
- Shipping policies.
- Return policies.
- Privacy policy.
- Terms and conditions.
- Footer content.
- Contact information.
- Social media links.
- Brand settings.
- Website title.
- Tagline.
- Logos.
- Favicon.
- Social sharing image.

Support:

- Draft and published status.
- Scheduled publication.
- Content preview.
- Revision history.
- Rollback.
- Section visibility.
- Section ordering.
- Publication permissions.
- Content audit logs.

Do not redesign the existing storefront.

Preserve its approved layouts, typography, colors, responsiveness, animations and interactive functionality.

Content should be managed independently from presentation.

## 19. Centralized media library

Implement a complete media library using the authorized Supabase storage configuration.

Support:

- Product photography.
- Product videos.
- Category images.
- Collection images.
- Website banners.
- Journal images.
- Brand logos.
- Favicon.
- Social sharing images.
- Packaging artwork.
- Product stickers.
- Supplier documents.
- Manufacturing documents.

Implement:

- Drag-and-drop uploads.
- Multiple file uploads.
- Media search.
- Folders or collections.
- File type filters.
- Image previews.
- File dimensions.
- File size information.
- Alt text.
- Captions.
- File replacement.
- Usage tracking.
- Duplicate detection where practical.
- Safe deletion.
- Download permissions.

Use separate public and private storage access.

Supplier documents, manufacturing documents and other sensitive files must remain private.

Use signed URLs for authorized private file access.

Validate file types and upload sizes.

Prevent executable or malicious file uploads.

Use optimized image formats and responsive image delivery for the storefront.

Maintain one authoritative product image source across product cards, product pages, search results, wishlist and cart.

## 20. SEO and website settings

Implement centralized SEO management.

Support:

- Product meta titles.
- Meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Social sharing images.
- Robots directives.
- Product structured data.
- Breadcrumb structured data.
- Organization structured data.
- Website structured data.
- XML sitemap configuration.
- Redirect management.
- Slug changes.
- Search engine visibility controls.

Ensure staging and development environments are not indexed.

Do not enable production indexing until the website is approved for launch.

Preserve existing product URLs where possible.

Provide appropriate redirects when approved slugs change.

## 21. Storefront integration preparation

Create secure and documented integration contracts between the Business Hub and the existing storefront.

Prepare public read access for:

- Published products.
- Active variations.
- Public selling prices.
- Public availability.
- Categories.
- Collections.
- Published CMS content.
- Public media.
- Website settings.
- SEO metadata.

Public responses must never include:

- Supplier names.
- Original sourcing names.
- Supplier prices.
- Manufacturing costs.
- Formulations.
- Internal stock movement records.
- Private staff information.
- Private documents.
- API credentials.

Prepare secure server-side contracts for Phase 6:

- Customer authentication.
- Cart validation.
- Checkout.
- Stock reservation.
- Order creation.
- Payment verification.
- Order history.
- Returns.
- Shipping updates.

Do not migrate the live storefront to the new backend until the data and integration are verified.

If both repositories are accessible and authorized, prepare a staging-only integration and demonstrate that approved Hub product and CMS changes appear on the staging storefront.

Do not change production DNS or deploy an unapproved storefront cutover.

## 22. Prepare order and marketplace architecture

Although complete sales functionality belongs to Phase 6, prepare the required shared architecture now to avoid rebuilding inventory, products or barcodes later.

Support these sales channels:

- SUFISILK website.
- Amazon India.
- Flipkart.
- Myntra.
- Meesho.
- AJIO.
- Nykaa.
- Manual sales.
- Future wholesale sales.
- Future retail POS.

Prepare channel-specific product mapping, external product identifiers, listing status, pricing, inventory allocation and synchronization contracts.

Do not create fake marketplace connections.

Do not display successful synchronization unless verified against an authorized API.

Marketplace integration must remain extensible and independent of the central product catalogue.

### Future fulfillment requirements

For Amazon, Flipkart and Myntra, support the marketplace-provided fulfillment and shipping workflow selected by SUFISILK.

For SUFISILK website orders, initially support manual courier management.

The future order workflow must support:

- Courier selection.
- Manual AWB entry.
- Tracking URL.
- Order barcode.
- Invoice barcode or QR code.
- Product picking by barcode.
- Packing verification.
- Shipping label printing.
- Packing slip printing.
- Dispatch confirmation.
- Courier handover manifest.
- Delivery tracking.
- Returns.
- Return-to-origin.
- COD reconciliation.

Prepare the necessary identifiers and reusable barcode and document-generation services during Phase 5B.

Complete the transactional order workflows during Phase 6.

## 23. Complete the business dashboard

Replace static dashboard placeholders with real database-driven information for completed modules.

Display:

- Total products.
- Published products.
- Draft products.
- Active variations.
- Total suppliers.
- Pending quotations.
- Pending purchase orders.
- Raw material inventory.
- Finished product inventory.
- Inventory valuation.
- Low-stock products.
- Low-stock raw materials.
- Production batches in progress.
- Pending quality inspections.
- Pending approvals.
- Recent activity.
- System status.
- Database connection status.
- Authentication status.
- Integration status.

Provide date filters and relevant quick actions.

Only display real information.

Do not generate fake revenue, orders, customers, graphs or inventory values.

Use clear empty states when no business records exist.

## 24. Global search, notifications and activity

Complete the existing global search interface.

Allow authorized search across:

- Products.
- SKUs.
- Barcodes.
- Suppliers.
- Raw materials.
- Purchase orders.
- Production batches.
- Inventory records.
- CMS content.
- Media.
- Staff.

Prepare support for order numbers, invoice numbers and AWB numbers when Phase 6 is implemented.

Implement keyboard shortcut Ctrl+K.

Respect permissions in search results.

Complete real notifications for:

- Low stock.
- Pending approvals.
- New supplier quotations.
- Purchase order updates.
- Material expiry.
- Production status.
- Quality inspection requirements.
- System errors.

Allow read/unread status, notification preferences and links to related records.

Maintain a searchable activity log with staff, action, entity, date and relevant changes.

Do not store passwords, secrets or sensitive authentication tokens in activity logs.

## 25. Business settings

Implement centralized business configuration.

Support:

- Legal business name.
- Brand name.
- Registered address.
- Contact details.
- GSTIN.
- Business registration details.
- Invoice prefix.
- Purchase order prefix.
- Production batch prefix.
- SKU generation rules.
- Default currency.
- Time zone.
- Financial year settings.
- Default warehouse.
- Tax settings.
- Measurement units.
- Barcode settings.
- Printing settings.
- Brand logos.
- Email sender configuration.
- Notification settings.

Do not hardcode legal business information that has not been approved.

Support configurable financial year numbering and document sequences.

Prevent duplicate document numbers.

## 26. Administrative UX requirements

Preserve the existing SUFISILK Business Hub design.

Maintain the current:

- Sidebar structure.
- Header.
- Breadcrumbs.
- Search interface.
- Light and dark mode.
- Typography.
- Component system.
- Brand color palette.

Improve usability where necessary without redesigning the application.

All management pages should provide:

- Consistent page headings.
- Primary action buttons.
- Search.
- Filters.
- Sorting.
- Pagination.
- Bulk actions.
- Loading states.
- Empty states.
- Error states.
- Confirmation dialogs.
- Success notifications.
- Unsaved-change warnings.
- Accessible forms.
- Clear validation messages.
- Responsive tables.
- Export actions where relevant.

Ensure buttons have readable text in default, hover, focus, active and disabled states in both light and dark mode.

Ensure forms remain usable on mobile devices.

Avoid unnecessary horizontal scrolling, oversized cards and excessive whitespace.

Use reusable components rather than duplicating UI code.

## 27. Database and application security

Security is mandatory during every development phase, not only during the final audit.

Implement:

- Row Level Security.
- Least-privilege access.
- Server-side authorization.
- Input validation.
- Secure storage policies.
- Protected administrative routes.
- Safe error messages.
- Rate limiting for sensitive endpoints.
- Secure password recovery.
- MFA enforcement for sensitive administrative roles where configured.
- CSRF protection where applicable.
- XSS prevention.
- SQL injection prevention.
- Secure file uploads.
- Secret management.
- Audit logging.
- Transactional inventory operations.
- Idempotency for repeatable operations.

Never expose service-role keys in frontend code.

Never disable RLS to make a feature work.

Never use unrestricted policies for private business tables.

Do not use localStorage as the authoritative database for business records.

Do not store production secrets in GitHub.

Document all public and private access policies.

## 28. Performance requirements

Optimize the application for real business usage.

Implement:

- Server-side pagination.
- Indexed database queries.
- Efficient filtering.
- Appropriate caching.
- Cache invalidation after mutations.
- Lazy-loaded routes.
- Optimized images.
- Debounced search.
- Reduced unnecessary API requests.
- Efficient dashboard aggregation.
- Bulk operations.
- Background processing where appropriate.
- Error recovery.

Avoid loading the entire product catalogue, inventory ledger or activity log into the browser.

The architecture must support thousands of products, variations, materials, orders and inventory transactions without major restructuring.

## 29. Testing and acceptance criteria

Do not mark Phase 5B complete simply because pages have been created.

Test all implemented functionality using real database-backed operations in an authorized development or staging environment.

### Mandatory end-to-end business workflow

Verify the following complete workflow:

1. Super Admin signs in.
2. Super Admin creates a staff account.
3. Staff permissions are correctly enforced.
4. Create a supplier.
5. Create a raw material.
6. Add supplier pricing.
7. Generate a purchase order.
8. Receive purchased materials.
9. Verify inventory increases correctly.
10. Create a perfume product.
11. Create 50 ML and 100 ML variations.
12. Generate unique SKUs and internal barcodes.
13. Create a formulation.
14. Create a bill of materials.
15. Create a production batch.
16. Reserve raw materials.
17. Record actual consumption.
18. Complete quality inspection.
19. Approve finished products.
20. Transfer finished products into inventory.
21. Verify raw material stock decreases correctly.
22. Verify finished product stock increases correctly.
23. Verify actual manufacturing costs.
24. Generate and print product barcode labels.
25. Scan a barcode and locate the correct product.
26. Upload product photography.
27. Publish approved product information.
28. Edit and publish CMS content.
29. Verify the public API returns only authorized information.
30. Verify unauthorized users cannot access private information.
31. Verify dashboard totals reflect actual records.
32. Verify all sensitive actions appear in activity logs.

Use isolated test data.

Do not insert demonstration records into the production database.

Clean up test data safely after verification.

### Additional testing

Run:

- TypeScript checks.
- Production build.
- Unit tests.
- Integration tests.
- Database migration tests.
- RLS permission tests.
- Authentication tests.
- Inventory concurrency tests.
- Duplicate transaction tests.
- Barcode validation tests.
- Import/export tests.
- PDF and print layout tests.
- Responsive layout tests.
- Keyboard accessibility tests.
- Light and dark mode tests.

Test at screen widths including 320px, 360px, 390px, 768px, 1024px, 1280px, 1440px and 1920px.

Fix all critical and high-severity issues discovered.

Do not suppress TypeScript errors or disable failing tests to report success.

## 30. Implementation rules

Follow these rules throughout the development cycle:

- Continue the existing project.
- Reuse existing working code.
- Do not create duplicate applications.
- Do not create duplicate databases.
- Do not create duplicate modules.
- Do not create non-functional buttons.
- Do not use fake API responses in production.
- Do not create misleading success indicators.
- Do not hardcode unapproved product prices.
- Do not invent supplier information.
- Do not alter approved SUFISILK branding.
- Do not overwrite approved storefront designs.
- Do not expose confidential business data.
- Do not deploy unapproved production changes.
- Do not begin unrelated future features.

Implement Phase 5B sequentially within this development cycle.

Do not stop after creating the database schema or page layouts.

Continue through the functional implementation and testing of each authorized module.

If an external authorization or credential is required, clearly identify the blocker and continue with independent tasks that can safely be completed.

## 31. Final development report

After completing this development cycle, provide a comprehensive report containing:

- Existing implementation audit.
- Features completed.
- Features partially completed.
- Features blocked.
- Existing components reused.
- New routes created.
- Existing routes updated.
- Database tables created or reused.
- Database migrations.
- RLS policies.
- Authentication implementation.
- Storage buckets and policies.
- API endpoints and integration contracts.
- Barcode and printing implementation.
- Catalogue migration results.
- Inventory transaction verification.
- Manufacturing workflow verification.
- Supplier and purchasing verification.
- CMS verification.
- Security test results.
- Automated test results.
- Responsive test results.
- Production build results.
- Git commit reference.
- Outstanding permissions or credentials.
- Exact remaining tasks.

Update the project documentation and development roadmap.

Clearly distinguish implemented, tested, unverified and blocked functionality.

Do not claim Phase 5B is complete if mandatory database-connected workflows have not been verified.

## Final instruction

Start with the existing project audit and database connection verification.

Then complete the maximum authorized scope of Phase 5B within this development cycle, following the requirements above.

The result should be a real, secure, maintainable and database-connected SUFISILK Business Hub capable of managing the business from supplier procurement through manufacturing, finished product inventory, barcode printing, product catalogue management and website content administration.

Do not start Phase 6 until Phase 5B has been reviewed and accepted.