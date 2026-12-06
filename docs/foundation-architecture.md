# Phase 5A technical handoff

This document distinguishes implemented browser foundations from designs awaiting the existing external database. It is not a migration, deployment or security approval.

## Shared controls (implemented)

- `DataTable`: bounded caller-provided rows, pagination, column visibility and optional controlled selection. Header selection affects only the current page; selected keys survive pagination. The caller supplies real actions and is responsible for permission checks. Staff and audit screens intentionally do not expose bulk writes.
- `UnsavedChangesDialog`: TanStack navigation blocker plus browser before-unload warning. CSV preview keeps its mapping when navigation is cancelled. Discard navigation loses only local work. Clear preview explicitly releases the warning. No file contents are persisted.
- `CurrencyInput` / `money.ts`: decimal text is retained during typing, valid amounts convert to integer paise, excess precision and unsafe magnitudes are rejected. Indian digit grouping is used for formatting. Negative input requires an explicit opt-in. These are tested reusable primitives, not an invoice/pricing screen or commercial numbering system.
- `import-export.ts`: Papa Parse, bounded 5 MB / 1,000-row preview, whole-file duplicate scanning, original row numbers for selected validation, formula-neutralized CSV generation. File parsing is not a server authorization boundary.
- Existing form controls, date fields, confirmation dialogs, permission-denied/empty/loading states remain reusable. Buttons allow wrapped enlarged text; the header and sign-in password row wrap rather than clipping controls.

## Authentication and permission boundaries (prepared, not live verified)

The single browser client validates the approved project and a browser-safe key, then narrows missing URL/key values before construction. Every sign-in, logout, recovery, password-change, session/staff read, staff query/write, settings query/write, activity read and health probe uses this factory. No screen constructs an alternate client. Recovery URLs come from a fixed origin allowlist. Auth request errors are generic. Account changes clear cached queries and reject older staff-profile responses.

UI permission rules and the default matrix are in `permissions.ts`; sidebar and page search use `visibleNav`. Presentation gates do not replace DB authorization. Custom roles and more granular permissions must be implemented in the live DB and mirrored in the UI together, after inspection. No DB-dependent access test has passed yet.

## Missing-string error audit

Rule in user terms: missing setup details must leave a feature unavailable, not be sent as a usable address or key.

| Place read in this task | Finding |
| --- | --- |
| Entry points: `router.tsx`, `start.ts`, `__root.tsx`, `server.ts` | No `src/main.tsx` exists. Router/bootstrap has no missing-string call matching the report. Existing server response header uses an empty-string fallback. Server files were not changed. |
| Connection validator and client factory | `new URL` and `createClient` run only after URL/key guards. Partial configuration fails closed. Added regression for key present / URL absent. |
| AuthProvider: session loading, sign-in, logout, reset email, password change | Every call guards a null factory result; reset origin is a definite browser string and reset destination is narrowed before use. |
| Login, forgot/reset password, profile password flow | Form strings are schema-validated or converted with an empty fallback. Auth runs through the same guarded provider. |
| Staff list and update; business settings read and update; activity logs | Every database operation guards a null client; optional record text has presentation fallbacks. No new writes added. |
| Manual health checks | Guards null client; no missing configuration passed into the probe. Schema, storage, security and jobs remain unverified. |
| Dashboard, Integration Center, Security Center, Backup | Honest unavailable/not-verified states. Corrected the dashboard's configured-but-signed-out auth label from “Ready” to “Not verified”. |
| Error reporting/capture | Optional serialized values, messages and stacks are narrowed or have string fallbacks. No matching call found. |
| Draft SQL functions: `has_permission`, `is_active_staff`, `log_activity`, `admin_update_staff`, `update_business_settings`, `provision_owner` | SQL does not consume browser environment strings and cannot produce this TypeScript entry-point diagnostic. Read only; existing separate security concerns remain in the acceptance report. |
| Background jobs | No job executor or scheduler exists; no matching call to inspect or execution to verify. |

The reported diagnostic was not reproduced; no fictional entry-point fix was created. Existing records, permissions, setting values and draft SQL were left unchanged.

## Storage design (not deployed)

Future inspection must establish which existing buckets can safely be reused. Public approved branding/product/site assets must be separated from private staff images, business documents, temporary imports and exports. Use independent storage authorization, MIME/content/size checks, unique paths and narrow signed URL expiry for private files. The current `file-validation.ts` is only browser preflight and safe-path generation. Upload progress, replacements, dimension inspection, metadata and optimization require an actual authorized storage flow; none is claimed.

## Background processing design (not deployed)

After live schema inspection, review a persistent job record with type, state, idempotency key, attempt count, scheduled time, claim lease, timestamps and sanitized failure summary. A trusted executor must atomically claim work, record attempt logs, retry with bounded backoff and acknowledge completion only after the side effect has succeeded. Cancellation must distinguish queued from running work. Never use page visits to seed or execute jobs. Choose an execution service only once authorization and platform capabilities are known; no worker, scheduler, test job or speculative SQL is added here.

## Integration and feature design (not deployed)

Integration Center currently contains status references and local filtering, not credential setup or verified provider accounts. Future secrets belong in managed secret storage, not public settings. Connection checks must verify actual provider access and distinguish configuration from connectivity. Future persistent feature flags need DB permission checks and audited changes; flags may never bypass staff status, RLS or sensitive-action authorization. Commercial integrations stay disabled in Phase 5A.

## Recovery and schema handoff

The owner reports External Connect is disabled while workspace authorization is being configured. Do not create another backend. Once the approved existing project can be connected: inspect tables/functions/policies/grants/auth/storage/migrations/extensions, reconcile the unapplied draft, review controlled provisioning and serialized last-owner protection, then request migration execution approval as appropriate. Do not claim idempotent `IF NOT EXISTS` proves compatibility with existing objects.

Recovery requires a verified database backup and separate media copy, reviewed dependencies, isolated rehearsal, owner authorization and forward-recovery SQL; a CSV download cannot restore auth, grants or storage. Preserve existing repository remotes. Domain/DNS and owner invitation steps remain in `owner-guide.md`; no storefront/DNS changes are made.

## Verification limits

See the single consolidated `phase5a-acceptance.md` for results. Browser tests exercise real local files in the available setup state, not mocked database writes or an authenticated owner. No full WCAG, assistive-technology, production performance, live auth, storage, scheduler or direct API security approval is implied.