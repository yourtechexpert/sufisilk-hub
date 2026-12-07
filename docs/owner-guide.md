# SUFISILK Business Hub — owner setup guide

## Current access

The root opens Sign in with enabled controls. The existing database is connected and reviewed foundation/draft migrations are applied, but the intended owner's verified account and staff assignment do not exist yet. Authentication and Phase 5B live acceptance are not complete. Setup preview is available only when configuration is absent/invalid.

## Connect the existing database

In Lovable open **Settings → General → External Supabase → Connect**, authorize your existing organization/project, and select **pbgenliimnwzltvdzirt**. Workspace owner/admin permissions may be needed. Do not enable Lovable Cloud or create a new project. Do not paste privileged keys into chat or browser configuration.
Current verification: workspace authorization is resolved. GitHub storefront HEAD matches the inspected snapshot; products/CMS are static and no other implemented business database was found. The existing project is the centralized backend. No replacement database was created.

Reviewed replacement migrations were applied through the migration tool. The original draft must never run unchanged. Configuration alone is not proof that login, storage or policies work. See `migration/architecture-verification.md` for exact findings and limitations.

## Controlled owner setup (after schema/security review)

An authorized administrator must invite **sarfrazfarooqui777@gmail.com** or use a reviewed owner-only setup operation. Open the invitation email, verify email ownership, choose a private password and sign in. Privileges must be assigned by a trusted administrative operation, not because the email was entered into a form. No password is hardcoded. Owner access and recovery must be tested before mandatory MFA is enabled.

For the initial account, open the connected Supabase project's **Authentication → Users → Invite user**. Invite the intended owner and complete the email verification; then confirm in the Hub chat. The controlled provisioning action refuses an unverified or wrong account and refuses a second initial owner. Do not paste passwords or keys into chat. No account was created or invitation sent during this checkpoint.

## Domains and authentication

Approve exact authentication redirects for `https://hub.sufisilk.com/reset-password`, the existing Lovable preview/published origins, and localhost only for development. Public staff sign-ups must remain disabled. The app uses fixed recovery destinations and rejects arbitrary external domains. The root must serve sign-in without `/hub`. Do not change storefront DNS; connect the Hub subdomain separately only after operational authentication and security acceptance. Do not publish the administration preview as a production private system before those checks.

## Current tools

- Import validation checks a local staff CSV, maps columns and downloads validation issues; it does not invite or import staff.
- Products, Suppliers and Website → Pages provide checked private draft record forms. Their authenticated saves remain unverified until owner access is ready; public publication is not enabled.
- Staff → Invite staff is implemented for authorized administrators; it sends an invitation and leaves access inactive pending verification/activation. Privileged role assignment requires role administration. Email delivery is not verified.
- The complete historical storefront catalogue/CMS source is preserved for review; no source prices, generated inventory or photography placeholders were imported or published.
- CSV rows can be selected across pages and validated together. Leaving a loaded preview asks whether to keep working or discard it; Clear preview removes the local file work intentionally.
- System Health reports manual verification status, not ongoing monitoring.
- Your profile supports device appearance only; cross-device saves, profile uploads and MFA are not yet implemented.
- Backup status is unverified. Confirm database plan/retention and separately back up stored media. CSV exports are not backups. No restore button is provided.

See `phase5a-acceptance.md` for verified checks, limitations and remaining dependencies.
