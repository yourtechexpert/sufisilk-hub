# SUFISILK Business Hub — Complete Operational Phase 5B

Continue development from the current working implementation.

I acknowledge the latest progress:

- Initial Super Admin configured.
- Active staff profile with all 38 permissions.
- One-time owner setup protection implemented.
- Live database health checks implemented.
- System Health, Integration Center and Security Center updated.
- Existing 63 automated tests passing.

I have access to the Business Hub.

Do not repeat the initial authentication setup or recreate existing functionality.

My previous complete Phase 5B development brief remains authoritative. All requirements from that brief must be preserved.

## 1. Development priorities

We have spent enough time establishing the application foundation.

Now prioritize actual operational business modules, database-connected functionality and complete business workflows.

Do not stop after implementing one module.

Do not repeatedly ask me whether to continue.

Continue implementing independent modules even when external configuration or manual authentication testing is pending.

I want maximum functional progress within this development cycle.

## 2. Close remaining foundation issues

Complete the following without delaying the business modules:

- Add automated tests for the new live system health checks.
- Verify all 11 existing core tables and their intended purposes.
- Review existing database migrations and RLS policies.
- Verify staff permissions at the database and application levels.
- Create the required storage buckets with appropriate security policies.
- Connect the Media Library to real storage.
- Provide the exact authentication callback and password recovery URLs that I must add to Supabase.
- Preserve the existing Super Admin account.
- Record personal authentication tests as pending until I complete them.

Investigate the source of the recurring errors referencing nonexistent files such as src/main.tsx and src/pages/NotFound.tsx.

Check build configuration, route generation, imports, project templates and cached diagnostics.

Do not create unnecessary files simply to suppress stale diagnostics.

## 3. Implement all remaining Phase 5B modules

Complete the following implementation sequence.

### A. Administration and business settings

Implement:

- Business profile.
- Legal business information.
- GST and tax configuration.
- Staff management.
- Roles and permissions.
- Warehouse settings.
- Document numbering.
- SKU numbering.
- Barcode configuration.
- Printing settings.
- Notification preferences.
- Email configuration.
- Integration settings.
- Activity logs.
- System health.

Use real database records for all settings.

Do not invent legal business details.

### B. Product catalogue

Implement complete product and variation management.

Our initial commercial catalogue consists of 30 perfumes, 10 attars and gift sets.

Perfume sizes:

- 50 ML.
- 100 ML.

Attar sizes:

- 3 ML.
- 6 ML.
- 12 ML.

Support categories, collections, fragrance families, fragrance notes, gender, attributes, ingredients, descriptions, images, pricing, GST, HSN, SKUs, barcodes, SEO and publication status.

Implement bulk editing, import/export, product duplication, revision history and archiving.

Inspect the existing storefront repository:

https://github.com/yourtechexpert/sufisilk

Prepare a safe migration of the existing 48 products and 103 size variations.

Keep unapproved products and prices in draft status.

Do not publish the previous demonstration catalogue as the final commercial catalogue.

### C. Supplier management and quotations

Implement supplier profiles, supplier catalogues, quotation requests, supplier price comparison and historical pricing.

Our initial suppliers include Rannu and Fragrance Haveli.

Support multiple suppliers for the same fragrance oil.

Maintain the original supplier fragrance name separately from the SUFISILK commercial product name.

Include:

- Price per kilogram.
- Price per gram.
- Minimum order quantity.
- GST information.
- Availability.
- Fragrance grade.
- Sample approval.
- Price history.
- Supplier documents.
- Payment terms.
- Lead times.

Create secure supplier quotation links.

Allow suppliers to view existing reference prices, enter missing prices, suggest revised prices and provide optional remarks.

Existing reference prices must remain read-only.

Individual price fields must not be mandatory.

Never expose competing suppliers' prices.

### D. Purchasing

Implement the complete workflow:

Purchase request → Quotation → Approval → Purchase order → Goods receipt → Quality inspection → Inventory update → Supplier invoice → Payment record.

Support partial deliveries, purchase returns, taxes, discounts, delivery expenses, supplier balances, PDF documents and printing.

Prevent duplicate goods receipts and duplicate inventory additions.

### E. Raw materials and packaging

Implement management for:

- Fragrance oils.
- Perfume bases.
- Alcohol.
- Carrier oils.
- Bottles.
- Caps.
- Sprayers.
- Roll-on components.
- UV stickers.
- Non-UV stickers.
- Boxes.
- Packaging seals.
- Shipping materials.
- Other consumables.

Support material-specific units, supplier prices, batch numbers, expiry dates, storage locations, quality status and reorder thresholds.

Support kilograms, grams, litres, millilitres, pieces, packs and boxes.

Never assume that weight and volume are directly interchangeable.

### F. Manufacturing

Implement:

- Fragrance formulations.
- Formula versions.
- Bills of materials.
- Production planning.
- Production batches.
- Raw material reservations.
- Material consumption.
- Maturation.
- Filling.
- Packaging.
- Quality inspections.
- Wastage.
- Rejected units.
- Batch approval.
- Finished product transfers.
- Batch traceability.
- Product quarantine and recalls.

Maintain complete traceability from purchased raw material batches to finished perfume and attar bottles.

Support different formulations and concentrations for individual products.

Preserve historical formulation versions and production costs.

### G. Product costing

Automatically calculate manufacturing costs from actual material prices, formulations and packaging requirements.

Include fragrance oils, bases, bottles, caps, sprayers, stickers, boxes, labour, wastage and overhead.

Calculate:

- Estimated manufacturing cost.
- Actual production batch cost.
- Cost per bottle.
- Cost per millilitre.
- Gross profit.
- Gross margin.
- Contribution profit.
- Break-even selling price.
- Channel-specific profitability.

Support configurable marketplace fees, payment processing fees and shipping expenses.

Never invent supplier prices, marketplace fees or selling prices.

### H. Inventory and warehouses

Implement one centralized inventory ledger for raw materials, packaging and finished products.

Include:

- Available stock.
- Reserved stock.
- Incoming stock.
- Damaged stock.
- Quarantined stock.
- Stock transfers.
- Stock adjustments.
- Physical stock counts.
- Inventory valuation.
- Batch tracking.
- Reorder alerts.
- Stock movement history.

Use transactional database operations.

Prevent negative inventory and duplicate stock movements.

Prepare stock reservation and release functions for website and marketplace orders.

### I. Barcode and printing centre

Implement internal Code 128 barcodes and appropriate QR codes.

Support product, variation, material, production batch and warehouse identification.

Support USB and Bluetooth barcode scanners, manual barcode entry and camera scanning where available.

Provide barcode lookup throughout relevant modules.

Implement:

- Barcode generation.
- Individual label printing.
- Bulk label printing.
- Print previews.
- PDF downloads.
- Configurable label dimensions.
- Thermal printer layouts.
- A4 and A5 printing.
- 4 × 6-inch shipping label layouts.

Prepare reusable components for order barcodes, invoice barcodes, GST invoices, packing slips, courier labels and dispatch manifests.

Do not represent internally generated barcodes as officially registered retail GTINs.

### J. Product sticker and packaging artwork

Implement centralized artwork management for perfume stickers, attar stickers, UV stickers, non-UV stickers, packaging boxes and seals.

Support product assignments, variation assignments, artwork versions, physical dimensions, approval status and print-ready file downloads.

Preserve the exact approved SUFISILK SS monogram and wordmark.

Never redraw or modify the approved branding.

### K. Website CMS and Media Library

Complete the centralized website content management system.

Manage homepage sections, banners, announcement bars, menus, mega menus, categories, collections, featured products, FAQs, journal articles, legal pages, footer, logos, favicon and social sharing images.

Implement drafts, previews, publishing, scheduled publishing, revision history and rollback.

Create a fully functional Media Library with:

- File uploads.
- Bulk uploads.
- Folders.
- Search.
- Filters.
- Alt text.
- Image dimensions.
- File replacement.
- Usage tracking.
- Safe deletion.
- Public and private storage separation.

Use one authoritative product image source across all storefront components.

Never expose confidential supplier documents or manufacturing information through public storage.

### L. SEO management

Implement product, category, collection, page and journal SEO controls.

Include metadata, canonical URLs, Open Graph, social sharing images, redirects, structured data, robots directives and sitemap configuration.

Keep staging environments excluded from search indexing.

### M. Dashboard and global features

Connect the dashboard to actual business data.

Replace disconnected placeholders as their corresponding modules become operational.

Include real product totals, supplier totals, purchase orders, inventory, low-stock alerts, production batches, pending approvals and recent activity.

Complete global search, Ctrl+K search, notifications and activity logs.

All results must respect staff permissions.

## 4. Shared database and storefront integration

Maintain the agreed architecture:

- sufisilk.com: customer-facing storefront.
- hub.sufisilk.com: private Business Hub.
- Two separate applications.
- Two separate GitHub repositories.
- One authoritative production Supabase project.

Do not create another database or enable a separate Lovable Cloud database.

The Business Hub must control products, variations, pricing, availability, website content, media and SEO.

Prepare secure public interfaces for the storefront.

Never expose manufacturing costs, supplier prices, formulations, staff information, administrative records or private inventory data.

Prepare staging integration and verify that approved Hub changes appear on the storefront.

Do not switch the production storefront to the new database without approval.

## 5. Prepare Phase 6 architecture

Prepare the required database contracts and reusable components for:

- Customer management.
- Website orders.
- Manual orders.
- Wholesale orders.
- Payments.
- GST invoices.
- Order barcodes.
- Invoice barcodes.
- Packing slips.
- Barcode-based picking and packing.
- Courier management.
- AWB numbers.
- Dispatch tracking.
- Returns.
- COD reconciliation.
- Marketplace product mappings.
- Marketplace inventory synchronization.
- Financial reconciliation.

Amazon, Flipkart and Myntra will use their supported marketplace delivery services.

SUFISILK website orders will initially use manually selected courier partners.

Prepare the architecture now, but do not claim live marketplace connectivity without authorized API access.

## 6. Interface requirements

Preserve the existing Business Hub interface and the 12 main navigation sections.

Do not redesign the entire application.

Every implemented page must include appropriate:

- Search.
- Filters.
- Pagination.
- Sorting.
- Bulk actions.
- Form validation.
- Loading states.
- Empty states.
- Error handling.
- Confirmation dialogs.
- Responsive layouts.
- Permission enforcement.

Use consistent components throughout the application.

Do not create nonfunctional buttons or placeholder management pages and report them as completed features.

## 7. Security and database requirements

Apply additive and version-controlled database migrations.

Preserve all existing records.

Implement RLS, server-side authorization, least-privilege permissions, secure storage, input validation, audit logs and transaction protection.

Never disable RLS to resolve implementation problems.

Never expose service-role keys or private credentials.

Do not use localStorage as the authoritative business database.

Ensure customer accounts cannot access Business Hub operations.

Use exact decimal or integer minor-unit monetary calculations.

Protect stock-changing operations against concurrency issues and duplicate requests.

## 8. Testing requirements

Add meaningful automated tests for every new module.

Do not rely exclusively on the existing 63 tests.

Verify the complete operational workflow:

Supplier → Quotation → Purchase order → Goods receipt → Raw material inventory → Formulation → Production batch → Quality approval → Finished product inventory → Product costing → Barcode printing → Staging storefront publication.

Use isolated test data and do not contaminate the production business database.

Run:

- TypeScript checks.
- Production builds.
- Unit tests.
- Integration tests.
- Database migration tests.
- RLS and permission tests.
- Unauthorized access tests.
- Inventory concurrency tests.
- Duplicate transaction tests.
- Barcode and printing tests.
- Responsive tests.
- Accessibility tests.

Do not suppress failing tests to report success.

## 9. Execution rules

Do not stop after every module.

Do not spend another development cycle exclusively on documentation, audits or foundation checks.

Implement the maximum remaining Phase 5B scope in this cycle.

If a module is blocked, continue implementing other modules.

Only request my intervention when genuinely required for external authorization, personal authentication, destructive changes, commercial decisions or production deployment.

Create recoverable Git checkpoints after major working milestones.

Update the existing documentation without creating duplicate project roadmaps.

## 10. Final acceptance report

At the end of this development cycle, provide a module-by-module report containing:

- Implemented functionality.
- Database-connected functionality.
- Verified functionality.
- Partially implemented functionality.
- Blocked functionality.
- Database tables created or reused.
- Applied migrations.
- Storage buckets and policies.
- New automated tests.
- Total passing and failing tests.
- Security verification.
- Production build results.
- Git commit references.
- Exact outstanding requirements.

Clearly distinguish implementation from verification.

Do not declare Phase 5B complete if essential business workflows remain disconnected.

Do not begin Phase 6 without acceptance of Phase 5B.

Start implementing the actual business modules now.