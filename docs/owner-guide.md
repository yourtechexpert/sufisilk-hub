# SUFISILK Business Hub — owner setup guide

## Current access

The root opens Sign in. Sign-in is intentionally unavailable until the existing database is connected. Use **Preview the Hub in setup mode** for the static interface and CSV file validation; this creates no accounts or business records. Phase 5A is not complete.

## Connect the existing database

In Lovable open **Settings → General → External Supabase → Connect**, authorize your existing organization/project, and select **pbgenliimnwzltvdzirt**. Workspace owner/admin permissions may be needed. Do not enable Lovable Cloud or create a new project. Do not paste privileged keys into chat or browser configuration.
Current owner update: the Connect button is disabled while workspace-level authorization is being configured. That authorization remains pending; no replacement database will be created and the migration will not run before inspection.

Once authorized, development must inspect the live shared database and adapt the unapplied SQL draft. The draft must not be run unchanged. Configuration alone is not proof that login, storage or policies work.

## Controlled owner setup (after schema/security review)

An authorized administrator must invite **sarfrazfarooqui777@gmail.com** or use a reviewed owner-only setup operation. Open the invitation email, verify email ownership, choose a private password and sign in. Privileges must be assigned by a trusted administrative operation, not because the email was entered into a form. No password is hardcoded. Owner access and recovery must be tested before mandatory MFA is enabled.

## Domains and authentication

Approve exact authentication redirects for `https://hub.sufisilk.com/reset-password`, the existing Lovable preview/published origins, and localhost only for development. Public staff sign-ups must remain disabled. The app uses fixed recovery destinations and rejects arbitrary external domains. The root must serve sign-in without `/hub`. Do not change storefront DNS; connect the Hub subdomain separately only after operational authentication and security acceptance. Do not publish the administration preview as a production private system before those checks.

## Current tools

- Import validation checks a local staff CSV, maps columns and downloads validation issues; it does not invite or import staff.
- CSV rows can be selected across pages and validated together. Leaving a loaded preview asks whether to keep working or discard it; Clear preview removes the local file work intentionally.
- System Health reports manual verification status, not ongoing monitoring.
- Your profile supports device appearance only; cross-device saves, profile uploads and MFA are not yet implemented.
- Backup status is unverified. Confirm database plan/retention and separately back up stored media. CSV exports are not backups. No restore button is provided.

See `phase5a-acceptance.md` for verified checks, limitations and remaining dependencies.
