# SUFISILK Business Hub – Phase 5A: Complete Enterprise Application Foundation

## 1. Project Context and Development Objective

Continue development of the existing SUFISILK Business Hub application.

The initial Phase 5A administration interface has already been implemented, including the sidebar, dashboard, authentication screens, roles, permissions, settings, notifications, activity logs and light/dark appearance modes.

The application was previously running in setup mode because Supabase was not connected.

This instruction expands and supersedes the previous Phase 5A completion brief.

The objective is to establish a complete, secure, scalable and production-quality business management foundation that supports all subsequent development phases without requiring repeated architectural changes.

Do not rebuild completed components unnecessarily.

Do not create another application.

Do not modify the existing customer-facing storefront during this phase.

## 2. Confirmed Infrastructure

Brand: SUFISILK

Business type: Premium perfumes, attars, fragrance products, gift sets and future lifestyle products.

Country: India

Currency: INR

Currency symbol: ₹

Business timezone: Asia/Kolkata

Public storefront:
https://sufisilk.com

Storefront repository:
https://github.com/yourtechexpert/sufisilk

Business Hub domain:
https://hub.sufisilk.com

Intended Business Hub repository:
https://github.com/yourtechexpert/sufisilk-hub

Existing Supabase project:
https://pbgenliimnwzltvdzirt.supabase.co

Supabase project reference:
pbgenliimnwzltvdzirt

Owner email:
sarfrazfarooqui777@gmail.com

Use the existing Supabase project exclusively.

Do not create another Supabase project or activate a separate Lovable Cloud database.

If GitHub synchronization creates a different repository, record the actual connected repository and preserve its connection.

Do not rename or delete connected repositories automatically.

## 3. Development Execution Strategy

Complete all Phase 5A requirements in this single development cycle wherever access permits.

Do not stop after every module to request approval.

Proceed sequentially through related implementation tasks.

Pause only when:

- External account authorization is required.
- Required permissions are unavailable.
- A destructive database operation requires approval.
- Owner account verification is required.
- A genuine technical blocker prevents safe implementation.

If one independent feature is blocked, continue other safe development tasks.

Do not spend credits repeatedly reviewing unchanged files.

Reuse existing components and tests.

Group related database migrations and development tasks.

Use targeted testing during development and one consolidated regression run at the end.

Save stable checkpoints throughout implementation.

Never fabricate completed functionality, successful connections or test results.

## 4. Existing Application Audit

Review the current Business Hub implementation before making changes.

Inspect:

- Application architecture.
- Routes.
- Authentication components.
- Layout components.
- Existing design system.
- Sidebar configuration.
- Role definitions.
- Permission definitions.
- Dashboard components.
- Settings components.
- Notification components.
- Activity log components.
- Existing database migration drafts.
- Environment configuration.
- Existing automated tests.
- GitHub connection.
- README.md.
- chat.md.
- roadmap.md.
- AGENTS.md.

Identify reusable components.

Remove unnecessary duplication.

Correct actual reproducible defects.

Do not investigate unrelated errors referring to files that do not exist in the current project.

Preserve the existing eight automated tests and expand coverage where necessary.

## 5. Supabase Connection and Database Inspection

Verify that the application is connected to the intended Supabase project.

Confirm the project reference matches:

pbgenliimnwzltvdzirt

If the project is not connected, request authorization through the official connection interface.

Before applying migrations, inspect:

- Existing schemas.
- Tables.
- Columns.
- Constraints.
- Foreign keys.
- Indexes.
- Functions.
- Triggers.
- Views.
- Database roles.
- API grants.
- Row Level Security policies.
- Authentication settings.
- Storage buckets.
- Storage access policies.
- Existing migrations.
- Installed extensions.

Do not assume the database is empty.

Do not overwrite existing records.

Do not delete existing tables automatically.

Reconcile the prepared migration draft with the actual database.

Use the Business Hub repository as the authoritative source for shared database migrations.

## 6. Central Database Architecture

Establish a modular PostgreSQL database architecture supporting future commerce and manufacturing requirements.

Prepare the foundation for:

- Business information.
- Staff profiles.
- Staff roles.
- Permissions.
- Staff role assignments.
- Role permission assignments.
- Staff invitations.
- Account status.
- User preferences.
- Business settings.
- Feature settings.
- Internal notifications.
- Notification preferences.
- Activity logs.
- Security events.
- Media metadata.
- Integration configuration.
- Background jobs.
- Job execution logs.
- Import records.
- Export records.
- System health records.

Use consistent naming conventions.

Use appropriate primary keys and foreign keys.

Use stable identifiers.

Use database constraints to enforce valid data.

Use indexes for frequently queried columns.

Store timestamps consistently and display them in Asia/Kolkata.

Support created_at and updated_at fields where appropriate.

Track created_by and updated_by for important administrative records.

Use archival or soft deletion where historical records must be retained.

Avoid unnecessary database complexity.

Do not create speculative commerce tables without defined requirements. Detailed catalog, manufacturing and inventory schemas belong to Phase 5B.

## 7. Database Migration Management

Create version-controlled migrations.

Requirements:

- One authoritative migration history.
- Clearly documented migration dependencies.
- Safe migration execution.
- Repeatable development setup.
- Idempotent seed operations.
- Migration verification.
- Rollback or forward-recovery procedures.
- Database schema documentation.

Do not run destructive SQL without approval.

Do not use manual dashboard changes as a substitute for version-controlled database migrations.

Document any Supabase dashboard configuration that cannot be represented in migrations.

Verify the applied database structure against the expected schema.

## 8. Database Security Architecture

Implement security from the beginning.

Requirements:

- Enable Row Level Security on exposed tables.
- Explicitly grant necessary Data API permissions.
- Deny unauthorized access by default.
- Separate public information from private business information.
- Apply record-level access controls.
- Apply operation-level permissions.
- Validate administrative operations server-side.
- Prevent unauthorized access through direct API requests.
- Prevent privilege escalation.
- Prevent unauthorized changes to ownership fields.
- Protect privileged database functions.
- Use secure database function execution permissions.
- Use security-invoker views where appropriate.

Do not use user-editable authentication metadata as the source of administrative privileges.

Do not rely solely on frontend route guards.

Do not rely solely on hidden menu items.

Never expose database passwords, service-role keys or secret API keys to the browser.

Run Supabase security advisors after implementation.

Document and resolve relevant security findings.

## 9. Complete Authentication System

Activate the existing authentication screens.

Implement actual Supabase authentication.

Support:

- Staff login.
- Secure logout.
- Forgot password.
- Password reset.
- Account invitation.
- Email verification.
- Session restoration.
- Session expiry handling.
- Invalid credential handling.
- Protected routes.
- Unauthorized access handling.
- Disabled account handling.
- Pending invitation handling.
- Password change.

Keep unrestricted public registration disabled.

Configure authentication redirect URLs for approved development and production domains.

Prevent open redirect vulnerabilities.

Do not allow arbitrary external redirect destinations.

Ensure password reset links expire according to secure authentication configuration.

Use generic authentication error messages where necessary to prevent account enumeration.

Do not store passwords in application database tables.

Do not log authentication tokens or passwords.

## 10. Super Admin Account Provisioning

Provision the owner account securely.

Owner email:

sarfrazfarooqui777@gmail.com

Use an authorized administrative invitation or controlled owner setup process.

Require verified ownership of the email address.

Assign Super Admin privileges only through a trusted server-side or authorized database operation.

Do not automatically assign Super Admin privileges to anyone simply because they submit the owner's email address.

Do not expose an unrestricted first-user-becomes-admin mechanism.

Do not hardcode a password.

Provide the owner with clear instructions for completing account setup.

Prevent accidental removal or deactivation of the last active Super Admin.

Record administrative role changes in the audit log.

## 11. Multi-Factor Authentication

Prepare and implement secure staff MFA using supported Supabase authentication capabilities.

Support:

- Authenticator application enrollment.
- TOTP verification.
- MFA enrollment status.
- MFA challenge during login.
- MFA management.
- Secure recovery procedures.

Allow the owner to require MFA for privileged staff.

Prepare policies requiring stronger authentication for sensitive administrative operations.

Do not activate a mandatory MFA policy before the owner has successfully enrolled and verified access.

Do not create insecure recovery mechanisms.

Clearly document any MFA functionality requiring owner configuration.

## 12. Staff Management

Complete the existing Staff module with real database operations.

Support:

- Staff listing.
- Staff search.
- Filtering by role.
- Filtering by account status.
- Sorting.
- Staff invitations.
- Staff profile management.
- Role assignment.
- Account activation.
- Account deactivation.
- Invitation cancellation.
- Invitation resend where supported.
- Account status history.
- Last sign-in information where securely available.
- Staff activity history.

Staff profile fields should include:

- Full name.
- Email address.
- Profile image.
- Phone number, optional.
- Job title.
- Department.
- Assigned roles.
- Account status.
- Joining date.
- Created date.
- Last updated date.

Do not expose sensitive authentication records directly through frontend queries.

Use authorized server-side operations for staff administration.

Do not allow ordinary staff to invite administrators or change their own permissions.

## 13. Roles and Permissions

Implement a granular permission architecture.

Default roles:

1. Super Admin.
2. Administrator.
3. Product Manager.
4. Inventory Manager.
5. Content Manager.
6. Marketing Manager.
7. Finance Manager.
8. Customer Support.
9. Viewer.

Support:

- Role listing.
- Role details.
- Permission matrix.
- Custom role creation.
- Custom role editing.
- Role duplication.
- Role assignment.
- Permission assignment.
- Permission grouping.
- Role usage information.

Prepare granular permissions for:

- Dashboard.
- Staff.
- Roles.
- Settings.
- Products.
- Categories.
- Collections.
- Inventory.
- Warehouses.
- Manufacturing.
- Suppliers.
- Purchasing.
- Orders.
- Customers.
- Returns.
- Finance.
- Reports.
- CMS.
- Media.
- Marketing.
- SEO.
- Sales channels.
- Integrations.
- Security.
- Audit logs.
- Import and export.

Support appropriate actions such as:

- View.
- Create.
- Edit.
- Delete.
- Publish.
- Approve.
- Export.
- Manage.

Protect built-in critical roles.

Prevent unauthorized permission modification.

Ensure permission changes take effect without relying on stale client-side state.

Future customer accounts must never inherit staff permissions.

## 14. Administration Layout and Design System

Preserve the existing professional administration design and improve consistency.

The Business Hub should feel like a premium business management application.

Requirements:

- Collapsible sidebar.
- Persistent sidebar preference.
- Organized navigation groups.
- Compact header.
- Breadcrumbs.
- Global search.
- Notification center.
- User profile menu.
- Light mode.
- Dark mode.
- System appearance preference.
- Responsive layout.
- Mobile navigation drawer.
- Consistent spacing.
- Consistent typography.
- Accessible color contrast.
- Consistent icons.
- Clear active navigation states.
- Professional tables.
- Consistent form controls.

Avoid:

- Excessive whitespace.
- Oversized dashboard cards.
- Excessive rounded corners.
- Unnecessary gradients.
- Decorative animations.
- Inconsistent typography.
- Unnecessary nested containers.
- Multiple competing navigation systems.

Ensure the application is efficient for daily business use.

## 15. Reusable Administration Components

Build a consistent reusable component library for future modules.

Include:

- Page headers.
- Breadcrumbs.
- Section headers.
- Data tables.
- Table pagination.
- Search controls.
- Filter controls.
- Sorting controls.
- Column visibility controls.
- Bulk selection.
- Bulk action bars.
- Status indicators.
- Tabs.
- Dropdown menus.
- Confirmation dialogs.
- Form drawers.
- Modal dialogs.
- File upload controls.
- Date selectors.
- Currency inputs.
- Number inputs.
- Form validation messages.
- Loading skeletons.
- Empty states.
- Error states.
- Success notifications.
- Unsaved changes warnings.
- Permission-denied states.

Ensure these components can be reused by Phase 5B and subsequent modules.

Do not build a different table or form system for every future page.

## 16. Dashboard

Complete the database-driven dashboard.

Prepare configurable dashboard widgets for:

- Total products.
- Active products.
- Pending product approvals.
- Inventory overview.
- Low-stock products.
- Orders overview.
- Sales overview.
- Revenue.
- Expenses.
- Pending tasks.
- Recent activity.
- Staff activity.
- Website publication status.
- Sales channel status.
- System health.

Display actual information from available database modules.

For modules not yet implemented, display a clear unavailable or not-configured state.

Do not display invented revenue, orders, customers, inventory quantities or growth percentages.

Support:

- Date-range selection.
- Widget visibility preferences.
- Dashboard refresh.
- Useful quick actions.
- Permission-aware widgets.

Do not query nonexistent commerce tables.

Prepare dashboard interfaces so future modules can provide real metrics without redesigning the dashboard.

## 17. Business Profile and Company Settings

Create a complete Business Profile settings section.

Support fields for:

- Business name.
- Brand name.
- Legal business name.
- Business email.
- Support email.
- Business phone.
- WhatsApp number.
- Website URL.
- Business address.
- Registered office address.
- City.
- State.
- Country.
- Postal code.
- GSTIN.
- PAN, where required.
- Business registration details.
- Manufacturer details.
- Country of origin.
- Customer support hours.

Keep sensitive legal and financial identifiers private.

Do not publish them automatically to the storefront.

Do not invent missing legal information.

Allow incomplete settings to remain unconfigured until supplied by the owner.

## 18. General Business Settings

Implement centralized settings for:

- Currency.
- Currency formatting.
- Timezone.
- Date format.
- Time format.
- Language preference.
- Financial year configuration.
- Default country.
- Default measurement units.
- Weight units.
- Dimension units.
- Business operating preferences.
- Record numbering configuration.

Prepare configurable numbering sequences for future:

- Orders.
- Invoices.
- Purchase orders.
- Production batches.
- Stock adjustments.
- Returns.
- Credit notes.

Do not issue real commercial invoice numbers during this phase.

Store monetary values using safe integer minor-unit calculations where applicable.

Use consistent INR formatting throughout the application.

## 19. Branding Settings

Implement centralized Business Hub branding management.

Support:

- Main logo.
- Light logo.
- Dark logo.
- SS favicon.
- Business Hub title.
- Brand name.
- Brand colors.
- Login screen branding.
- Logo dimensions.

Preserve the approved SUFISILK logo and SS symbol.

Do not redesign or replace the approved logo.

Allow the owner to upload approved assets later.

Use appropriate fallback branding when an asset is unavailable.

Business Hub branding changes must not automatically modify the public storefront until the Phase 5C integration is implemented.

## 20. User Profile and Preferences

Create a complete user profile page.

Allow authorized staff to manage:

- Name.
- Profile photo.
- Optional phone number.
- Appearance preference.
- Notification preferences.
- Sidebar preference.
- Table density.
- Default landing page.
- Date and time display preferences.
- Password.
- MFA settings.

Store preferences persistently.

Separate user preferences from global business settings.

Staff must not be able to modify their own role, account status or privileged permissions through their profile.

## 21. Notification Center

Implement a real persistent internal notification system.

Support:

- Unread notifications.
- Read notifications.
- Notification count.
- Mark as read.
- Mark all as read.
- Notification history.
- Notification categories.
- Notification priority.
- Notification timestamps.
- Links to authorized related records.
- User-specific notifications.
- Role-targeted notifications.
- Notification preferences.

Prepare notification categories for:

- Security.
- Staff invitations.
- System events.
- Product approvals.
- Inventory alerts.
- Order events.
- Content approvals.
- Marketplace synchronization.
- Background jobs.

Only generate actual notifications for implemented events.

Do not fabricate order or inventory notifications.

External email, SMS and WhatsApp delivery will be implemented in later phases, except supported authentication emails.

## 22. Activity Logs and Audit Trail

Implement a persistent administrative audit system.

Record important events such as:

- Staff invitations.
- Role changes.
- Permission changes.
- Account activation.
- Account deactivation.
- Settings changes.
- Branding changes.
- Security configuration changes.
- Media changes.
- Integration configuration changes.
- Import and export operations.
- Background job events.

Audit records should include:

- Event type.
- Actor.
- Target record.
- Module.
- Timestamp.
- Action.
- Outcome.
- Relevant change summary.
- Request or correlation identifier where appropriate.

Store before-and-after values only when safe and necessary.

Never record passwords, authentication tokens, secret keys or other sensitive credentials.

Prevent ordinary staff from modifying or deleting audit records.

Support:

- Search.
- Filtering.
- Date ranges.
- Actor filters.
- Module filters.
- Event filters.
- Authorized export.

Prepare retention and archival policies.

## 23. Global Search

Complete the global search foundation.

Support keyboard shortcut Ctrl+K and Cmd+K.

Search currently available:

- Navigation pages.
- Settings.
- Staff records where authorized.
- Roles where authorized.
- Relevant administration actions.

Prepare extensible search providers for future:

- Products.
- SKUs.
- Orders.
- Customers.
- Suppliers.
- Purchase orders.
- Inventory batches.
- Website content.
- Media files.
- Marketplace listings.

Respect staff permissions.

Do not expose private record names or search results to unauthorized users.

Support keyboard navigation and accessible search dialogs.

Use efficient queries and appropriate debouncing.

Do not load the entire database into the browser.

## 24. Media and Storage Infrastructure

Establish the shared media storage foundation.

Prepare appropriate storage areas for:

- Public branding assets.
- Public product media.
- Public website media.
- Private business documents.
- Staff profile images.
- Temporary imports.
- Authorized exports.

Apply appropriate storage access policies.

Keep private documents in private storage.

Use signed URLs where necessary.

Support initial branding and profile image uploads.

Implement reusable upload infrastructure with:

- File type validation.
- File size validation.
- Safe filenames.
- Unique storage paths.
- Upload progress.
- Upload error handling.
- File metadata.
- Image dimensions.
- Alternative text fields where appropriate.
- Safe replacement.
- Permission checks.

Reject unsafe file types.

Do not allow unrestricted executable uploads.

Prepare the image optimization architecture for responsive WebP or AVIF delivery where supported.

Do not claim image optimization is active unless it has actually been implemented and tested.

The full Media Library interface, asset usage tracking and storefront media migration will be completed in Phase 5B and 5C.

## 25. Import and Export Infrastructure

Create reusable data import and export services.

Support foundational capabilities for:

- CSV parsing.
- File validation.
- Column mapping.
- Required field validation.
- Duplicate detection.
- Import preview.
- Dry-run validation.
- Row-level error reporting.
- Import history.
- Export history.
- Authorized CSV downloads.

Implement working import or export operations for appropriate existing modules.

Prepare adapters for future product, inventory, supplier and marketplace imports.

Protect against CSV formula injection.

Do not expose private information in unauthorized exports.

Do not silently overwrite records during imports.

Large import jobs should use the background processing architecture when available.

## 26. Background Job Infrastructure

Prepare a persistent job-processing architecture for future business operations.

Support:

- Job identifiers.
- Job types.
- Pending status.
- Running status.
- Completed status.
- Failed status.
- Cancelled status.
- Retry scheduling.
- Attempt counts.
- Execution timestamps.
- Error summaries.
- Idempotency keys.
- Job execution logs.

Prepare the architecture for:

- Bulk product imports.
- Media processing.
- Website publication.
- Inventory synchronization.
- Marketplace publishing.
- Report generation.
- Email notifications.
- Scheduled maintenance.

Implement and test a safe internal job using an appropriate supported execution mechanism.

Do not present queued jobs as completed unless execution has genuinely occurred.

Do not claim a background worker or scheduler is operational if it has not been deployed.

Do not activate live marketplace or commercial jobs.

## 27. Integration Center

Create a centralized Integration Center.

Prepare integration categories for:

### Infrastructure

- Supabase.
- GitHub.
- Website storefront.
- Storage.
- Email delivery.

### Payments

- Razorpay.
- Other future payment providers.

### Shipping

- Shiprocket.
- Direct courier integrations.

### Marketplaces

- Amazon India.
- Flipkart.
- Myntra.
- Meesho.
- AJIO.
- Nykaa.

### Marketing

- Google Analytics.
- Google Tag Manager.
- Meta.
- Google Merchant Center.
- Email marketing.

Display honest integration states:

- Not configured.
- Configuration required.
- Connected.
- Connection failed.
- Disabled.
- Coming in a later phase.

Only show Connected after actual verification.

Implement real connection status checks for available infrastructure.

Prepare secure integration configuration interfaces.

Never store external service secrets in public settings.

Do not activate payment, shipping, marketplace or marketing integrations during Phase 5A.

## 28. Feature Management

Implement a centralized feature configuration system.

Support internal feature flags for:

- Staff authentication.
- Staff invitations.
- MFA requirements.
- Website CMS.
- Media Library.
- Product management.
- Inventory management.
- Manufacturing.
- Purchasing.
- Customer registration.
- Commercial checkout.
- Live payments.
- Shipping integrations.
- Marketplace publishing.
- Marketing analytics.
- Search engine indexing.

Separate internal feature flags from public website settings.

Only authorized administrators may change permitted feature flags.

Keep restricted commercial features disabled.

Feature flags must not bypass authentication or authorization.

Do not allow an administrator to activate unfinished integrations accidentally.

## 29. System Health and Diagnostics

Implement a System Health page.

Display verified information for:

- Database connectivity.
- Authentication availability.
- Storage connectivity.
- Application environment.
- Application version.
- Database migration status.
- Background job availability.
- Configured integrations.
- Recent application errors.
- Relevant security findings.

Display the last successful check timestamp.

Provide a manual refresh or connection test where appropriate.

Do not expose secret values or raw sensitive error traces.

Do not claim continuous monitoring is active unless an actual monitoring mechanism exists.

Prepare the architecture for future uptime monitoring and operational alerts.

## 30. Security Center

Create a dedicated Security Center.

Include:

- Authentication configuration status.
- MFA configuration status.
- Staff account status overview.
- Privileged account overview.
- Recent security events.
- Session security configuration.
- Password policy information.
- Public registration status.
- Database access policy status.
- Relevant Supabase security advisor findings.

Implement secure account deactivation.

Ensure disabled staff cannot continue performing protected operations.

Use appropriate session revocation and current account-status checks.

Protect sensitive administrative operations with server-side authorization.

Prepare secure session management capabilities using supported authentication interfaces.

Do not expose raw access tokens or refresh tokens.

## 31. Backup and Recovery Preparation

Create a Backup and Recovery settings area.

Document:

- Current Supabase backup capabilities.
- Hosting plan limitations.
- Database recovery procedures.
- Database migration recovery procedures.
- Media recovery requirements.
- Configuration export procedures.
- GitHub recovery procedures.
- Disaster recovery responsibilities.

Implement authorized configuration exports where safe.

Do not include secrets or passwords in exported settings.

Clearly distinguish database backups from CSV exports.

Do not claim automated backups or point-in-time recovery are active unless verified.

Do not implement destructive restore operations in the administration interface during this phase.

## 32. Error Handling and Application Logging

Implement consistent application-wide error handling.

Support:

- Authentication failures.
- Permission failures.
- Database connection failures.
- Validation failures.
- Upload failures.
- Network failures.
- Unexpected application errors.
- Background job failures.

Provide clear user-facing messages.

Keep technical diagnostics restricted to authorized staff.

Avoid exposing stack traces, SQL details or sensitive configuration to ordinary users.

Prepare structured application logs with appropriate severity levels.

Use request or correlation identifiers where useful.

Prevent sensitive information from entering logs.

## 33. Performance Architecture

Optimize the administration application for long-term scalability.

Requirements:

- Route-level code splitting.
- Lazy loading for future modules.
- Efficient database queries.
- Server-side pagination.
- Appropriate database indexes.
- Controlled caching.
- Query invalidation.
- Request deduplication.
- Efficient table rendering.
- Debounced search.
- Optimized image loading.
- Minimal unnecessary re-renders.
- Controlled dependency size.

Do not fetch every business record when opening a page.

Do not load unfinished modules unnecessarily.

Avoid excessive database polling.

Avoid unnecessary realtime subscriptions.

Verify that navigation between existing pages is fast and responsive.

## 34. Responsive Design and Accessibility

Verify the Business Hub at representative widths including:

- 320px.
- 375px.
- 390px.
- 430px.
- 768px.
- 1024px.
- 1280px.
- 1440px.
- 1920px.

Requirements:

- No unintended horizontal page scrolling.
- Accessible mobile navigation.
- Usable data tables.
- Appropriate table scrolling where necessary.
- Responsive forms.
- Accessible dialogs.
- Visible keyboard focus.
- Logical keyboard navigation.
- Proper form labels.
- Clear validation messages.
- Accessible color contrast.
- Support for text enlargement.
- Reduced-motion preferences.
- Accessible light and dark modes.

Target WCAG 2.2 AA where applicable.

Document any accessibility checks that require manual testing or real assistive technologies.

Do not claim full compliance based only on automated scores.

## 35. Business Rules for Future Modules

Preserve the following official SUFISILK product rules.

Perfume bottle sizes:

- 50 ML.
- 100 ML.

Attar bottle sizes:

- 3 ML.
- 6 ML.
- 12 ML.

Do not introduce 30 ML perfumes.

Do not introduce unsupported bottle sizes.

Do not introduce fragrance comparison.

The existing public storefront contains 48 parent products and 103 valid configurations.

Do not recreate or import the existing catalog during Phase 5A.

Prepare the shared architecture for catalog migration during Phase 5C.

The Business Hub will eventually manage manufacturing, fragrance oils, packaging materials, suppliers, production batches, product costs, finished inventory and multi-channel sales.

Do not implement incomplete manufacturing or inventory operations in Phase 5A.

## 36. Future Multi-Channel Commerce Architecture

Prepare the common application infrastructure for future sales channels.

The long-term objective is to create products centrally and publish them to approved marketplaces through authorized APIs.

Future channels include:

- SUFISILK.com.
- Amazon India.
- Flipkart.
- Myntra.
- Meesho.
- AJIO.
- Nykaa.

Prepare reusable concepts for:

- Integration identifiers.
- Channel identifiers.
- Connection status.
- Background synchronization jobs.
- Retry handling.
- Integration activity logs.
- Secure credential references.
- Error reporting.

Detailed marketplace listing tables and channel-specific catalog mappings belong to Phase 5D.

Actual marketplace API connections and external publishing belong to Phase 7B.

Do not create fake connected marketplace accounts.

## 37. Navigation and Future Modules

Preserve the complete Business Hub navigation architecture.

For future modules:

- Clearly identify their development phase.
- Use a consistent Coming Soon or Not Configured state.
- Do not display fake business data.
- Do not provide non-functional buttons that appear operational.
- Respect staff permissions even for navigation visibility.

Complete all actual Phase 5A modules.

Prepare Phase 5B to reuse the existing layout, components, settings, permissions, storage and background job infrastructure.

## 38. Production Safeguards

Keep the following disabled:

- Public customer registration.
- Live commercial checkout.
- Live payments.
- Real commercial order processing.
- Live shipping integrations.
- Marketplace publishing.
- Marketplace synchronization.
- External marketing analytics.
- Search engine indexing.

Keep the Business Hub private and protected by authentication.

Configure appropriate noindex directives.

Do not rely on robots directives as a security mechanism.

The public storefront must remain unchanged during Phase 5A.

## 39. Automated Testing

Preserve the existing automated tests.

Add meaningful tests covering:

- Database configuration.
- Authentication states.
- Protected routes.
- Session handling.
- Staff invitations.
- Staff account status.
- Role assignment.
- Permission enforcement.
- Privilege escalation prevention.
- Business settings.
- User preferences.
- Notification operations.
- Activity logs.
- Global search permissions.
- File validation.
- Storage access.
- Import validation.
- Export authorization.
- Background job lifecycle.
- Feature flags.
- Integration status.
- Error handling.

Use actual database integration tests for security-sensitive behavior.

Do not substitute mocked permission tests for actual database authorization tests.

Use isolated test records and clean them up safely.

Never delete genuine business records during testing.

## 40. Security Acceptance Testing

Test the nine default staff roles.

Verify that:

- Unauthenticated users cannot access private business data.
- Authenticated users without staff authorization cannot access the Business Hub.
- Viewers cannot perform unauthorized writes.
- Staff cannot modify their own roles.
- Staff cannot elevate their own permissions.
- Restricted settings cannot be changed without permission.
- Disabled staff cannot continue protected operations.
- Private storage cannot be accessed publicly.
- Audit records cannot be altered by ordinary staff.
- Sensitive data is excluded from unauthorized exports.
- Direct API requests cannot bypass application permissions.
- Privileged API keys are absent from frontend bundles.
- Public registration remains disabled.
- Password reset and authentication redirects are secure.

Run database security advisors.

Resolve relevant high-risk and critical findings before acceptance.

Document remaining findings and their actual impact.

## 41. Browser and Functional Acceptance

Perform practical browser testing for:

- Staff login.
- Logout.
- Password reset where testable.
- Owner account setup.
- Staff management.
- Role management.
- Permission restrictions.
- Dashboard.
- Business settings.
- Branding settings.
- User profile.
- Notification center.
- Activity logs.
- Global search.
- Media upload foundation.
- System Health.
- Security Center.
- Integration Center.
- Light mode.
- Dark mode.
- Mobile navigation.
- Responsive tables.
- Form validation.
- Persistent settings.

Verify that saved records remain available after browser refresh and subsequent login.

Do not mark authentication or owner verification as passed if owner action is still pending.

## 42. Build and Performance Acceptance

Run:

- TypeScript validation.
- Production build.
- Automated tests.
- Database integration tests.
- Security checks.
- Dependency vulnerability checks.
- Representative desktop performance checks.
- Representative mobile performance checks.
- Responsive browser checks.
- Keyboard accessibility checks.

Use a stable code revision for final performance measurements.

Record actual results.

Apply reasonable test timeouts.

Do not allow abandoned test processes to block unrelated development.

Do not fabricate performance scores.

## 43. Documentation

Update and maintain:

- README.md.
- chat.md.
- roadmap.md.
- AGENTS.md.

Create or update the following technical documentation:

- Database architecture.
- Migration strategy.
- Authentication architecture.
- Roles and permissions matrix.
- Security architecture.
- Storage architecture.
- Shared component documentation.
- Integration architecture.
- Background job architecture.
- Backup and recovery procedures.
- Business Hub owner guide.
- Phase 5A implementation report.
- Phase 5A acceptance report.

Avoid creating multiple redundant reports containing identical information.

Use existing documentation where appropriate.

Document actual implemented behavior, not only planned functionality.

## 44. GitHub and Development Checkpoints

Verify the actual connected GitHub repository.

Save stable development checkpoints.

Do not commit:

- Database passwords.
- Secret API keys.
- Service-role keys.
- Personal access tokens.
- Authentication tokens.
- Private environment files.
- Private customer or business exports.

Provide a safe environment configuration example without secret values.

If execution is interrupted, resume from the latest stable checkpoint.

Do not restart the entire development phase.

## 45. Business Hub Domain and Deployment Preparation

Prepare the application for:

https://hub.sufisilk.com

The root domain must display the secure Business Hub login when the user is unauthenticated.

Do not require:

https://hub.sufisilk.com/hub

Configure routing and authentication redirects appropriately.

Prepare custom-domain connection instructions.

Do not modify existing DNS records automatically.

Do not modify sufisilk.com.

Do not expose the administration application publicly without operational authentication and access controls.

## 46. Phase 5A Completion Criteria

Phase 5A is complete only when the following requirements are genuinely verified:

- Existing Supabase connection.
- Applied and verified database migrations.
- Secure staff authentication.
- Verified owner provisioning.
- Operational roles and permissions.
- Persistent staff management.
- Persistent business settings.
- Persistent user preferences.
- Working notification center.
- Working audit logs.
- Permission-aware global search.
- Media storage foundation.
- Import and export foundation.
- Background job foundation.
- Integration Center.
- Feature management.
- System Health.
- Security Center.
- Backup and recovery documentation.
- Responsive administration interface.
- Automated tests.
- Database authorization tests.
- Production build.
- Updated technical documentation.

Clearly distinguish:

- Completed and verified.
- Implemented but awaiting owner action.
- Implemented but awaiting external configuration.
- Prepared infrastructure.
- Deferred to a later phase.
- Failed or blocked.

Do not declare Phase 5A complete if critical authentication, database or security requirements remain unverified.

## 47. Consolidated Acceptance Report

Provide one final consolidated report containing:

1. Executive summary.
2. Completed modules.
3. Database migration results.
4. Authentication status.
5. Owner account status.
6. Staff management status.
7. Roles and permissions verification.
8. Security test results.
9. Storage verification.
10. Background job verification.
11. Browser test results.
12. Automated test results.
13. Performance results.
14. Accessibility results.
15. GitHub checkpoint.
16. Actual connected repository.
17. Outstanding owner actions.
18. External dependencies.
19. Deferred functionality.
20. Phase 5B readiness.

Include actual counts and measurements wherever available.

Do not provide unsupported completion percentages.

## 48. Final Execution Command

Start actual implementation immediately.

Continue from the existing Phase 5A foundation.

Complete all 48 sections of this brief wherever the necessary access is available.

Do not respond only with another roadmap or implementation plan.

Do not repeat the initial administration interface development.

Do not create another Supabase project.

Do not modify the existing storefront.

Do not ask for an existing Business Hub project URL because this is the Business Hub project.

Do not stop for unnecessary intermediate approvals.

Minimize unnecessary credit consumption.

Save stable checkpoints.

Complete Phase 5A implementation and acceptance.

Provide clear owner login and setup instructions.

Stop before Phase 5B.