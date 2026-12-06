# chat.md — Central Project Context

> Read this file and every file the user provides before any task. Update it when new info, files or instructions arrive. Assumptions are never recorded as facts.

## Project overview

**SUFISILK Business Hub** — a new, independent, enterprise-quality staff administration app for SUFISILK, an Indian premium perfume & attar brand. It will become the authoritative management system for the whole business. Built from scratch (no prior Hub code).

- Public storefront (separate, DO NOT MODIFY): https://sufisilk.com — repo github.com/yourtechexpert/sufisilk
- Hub future domain: https://hub.sufisilk.com — intended repo github.com/yourtechexpert/sufisilk-hub (empty)
- Shared existing Supabase: https://pbgenliimnwzltvdzirt.supabase.co (ref `pbgenliimnwzltvdzirt`)
- INR · Asia/Kolkata · India
- Intended Super Admin: sarfrazfarooqui777@gmail.com

## Reference files

| File                                                                                                                         | Purpose                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Create_SUFISILK_Business_Hub_pasted.md (upload, 2026-12-06)                                                                  | Full brief: architecture, design, module list, Phase 5A scope, product rules, security, roadmap, execution instructions |
| SUFISILK_Business_Hub_-_Phase_5A_Complete_pasted.md (upload, 2026-12-06; preserved verbatim in docs/phase5a-requirements.md) | Superseding 48-section Phase 5A brief; complete independent work without intermediate approval; stop before Phase 5B    |
| roadmap.md                                                                                                                   | Phase list + 5A checklist                                                                                               |
| docs/foundation-architecture.md                                                                                               | Implemented shared controls, complete missing-value audit and explicitly undeployed storage/job/security handoff |
| README.md                                                                                                                    | Structure, DB architecture, migration strategy                                                                          |
| database/migrations/20261206000000_phase5a_foundation.sql                                                                    | Draft foundation SQL (NOT applied)                                                                                      |

## Built so far (Phase 5A, 2026-12-06) — verified in browser + tests

- Admin shell: collapsible sidebar with ALL modules (future ones marked "Soon" → "not yet available" page with phase), header with breadcrumbs, Ctrl+K page search, notification center (empty), dark/light toggle (persists), profile menu.
- Pages: Dashboard (honest empty states, system status, channel status), Activity logs, Notifications, System settings (business, branding, security, preferences), Staff (role/status management), Roles & permissions matrix.
- Auth screens: login, forgot password, reset password (12+ chars, letter+number). No public registration. Protected layout: requires session + active staff once DB is connected; otherwise "Access pending".
- Setup mode: until Supabase is connected the Hub is viewable read-only with a clear banner; sign-in disabled.
- 9 roles + 27 permissions (src/lib/permissions.ts, mirrored in SQL). Tests: src/test/permissions.test.ts (pass).
- Draft migration: staff_members, role_permissions, business_settings, audit_logs; RLS on all; explicit grants; checked RPCs; owner auto-provisioned to Super Admin only after email verification.

## Pending / next

1. **WAITING ON OWNER:** External Supabase Connect is currently disabled in Project Settings; owner is configuring authorization at workspace level. Connect only the existing project once authorization permits it; no new project or Lovable Cloud.
2. Then: inspect live schema, avoid duplicates, adapt + apply migration, point `src/lib/supabase.ts` at the connected client config, disable open sign-ups, verify owner login, run auth security checks.
3. Owner reviews design/DB/auth. **Stop after Phase 5A** — do not start 5B until approved.

## Errors / bugs

- Latest reported `src/main.tsx(7,6): string | undefined is not assignable to string`: this entry-point file does not exist in the current TanStack Start project; investigate current signals only, not a nonexistent file.
- Continuation verified the client factory, validator and every database/auth caller guard missing configuration; added missing-URL regression. Current harness build OK; reported error not reproduced. Found and fixed actual 200% text overflow in shared controls/auth layout.
- New reported `src/lib/utils.ts(5,23): number is not assignable to string`: not reproduced; helper already normalizes `ClassValue` through `clsx`. Regression passes and current harness build is OK. All 43 UI helper consumers share the safe normalization; no alternative class merger exists.
- Reported `src/pages/Index.tsx(12,5): handleClose does not exist on type 'unknown'` — that file does not exist in this project (stale template error); latest build is OK.

## Must NOT do

- Do not create another storefront, another Supabase project, or enable Lovable Cloud.
- Do not modify the existing storefront.
- Do not import/recreate the 48 parent products / 103 configurations in 5A (Phase 5C).
- Do not introduce fragrance comparison.
- Do not fabricate orders, revenue, customers, charts or stats; no fake working modules.
- Do not connect live marketplaces or publish externally in 5A.
- Do not hardcode passwords; do not grant privileges to unverified users; never expose service-role keys/DB passwords; never commit secrets.
- Never rewrite the whole project for a small change; never remove functionality without permission.

## Business rules

- Mandatory sizes — Perfumes: 50 ML, 100 ML. Attars: 3 ML, 6 ML, 12 ML.
- Future: create product once, publish to selected marketplaces via authorized APIs (Phase 5D/7B).
- Protect manufacturing costs and supplier info (only finance/inventory/admin roles).

## Working rules from the user

- Read all relevant files first; latest applicable instructions win; ask when unclear or contradictory.
- Files may have any name — judge by content.
- Make only necessary changes; verify; report honestly.
- After each task summarize: changes, fixes, files modified, what remains, whether chat.md was updated.
- Never shorten customer-provided content.

## Change history

- 2026-12-06: Independent continuation complete for local CSV bulk checks, selection across pages, unsaved-preview navigation protection and exact INR/paise reusable primitives. Updated shared table, buttons/header/banner/auth layout, import validator/page, dashboard auth status, added controls/helpers/tests and technical handoff; README, owner guide, acceptance report, roadmap and AGENTS updated. 37/37 tests pass, latest harness build OK, real local CSV browser flows pass, zero page errors, 36 width checks and 12 200% text checks without whole-page overflow. No DB/security/owner acceptance, performance score or full WCAG claim; no migration or storefront changes. Existing project authorization remains the blocker; Phase 5B not started.
- 2026-12-06 07:14 UTC: Owner reports disabled External Connect while configuring workspace authorization. Continuing independent Phase 5A reusable controls and local validation; migration, connectivity, authentication and DB security remain pending and unverified.
- 2026-12-06: Expanded brief implementation checkpoint: added Integration Center, manual System Health, Security Center, Backup/Recovery status, profile/device appearance, CSV mapping/validation and safe issue downloads; reusable table/upload preflight; bounded staff/audit queries and confirmations; shared navigation permission filter; safe auth redirects/cache/stale-response handling. Fixed whole-page table overflow and sidebar preference restoration. Root now opens login. Notifications/MFA/timeout states no longer imply implemented functionality. No DB changes, storefront changes or new Cloud project.
- Verification: 27/27 tests (original 8 + 19 new), harness build OK, 108 page/width checks with zero horizontal overflow, eight browser flows and zero page errors. No known vulnerabilities in 54 production dependencies. Auth/database/storage/jobs and owner access remain unverified; no performance score/full accessibility claim. Details: docs/phase5a-acceptance.md; setup: docs/owner-guide.md.
- Files changed: new shared validation/table/access/metadata/diagnostic modules, six new content pages, relevant auth/navigation/layout/route files, test foundation, dependency manifest/lockfile, environment example and docs; README, roadmap and AGENTS updated. Original SQL remains unapplied and unchanged; audit issues are documented. Actual GitHub connection is not verified; existing remotes preserved. Phase 5A remains incomplete, waiting on existing-project authorization and schema inspection; Phase 5B not started.
- 2026-12-06 06:59 UTC: Read the full expanded Phase 5A brief. Beginning safe independent foundations; external database is still unavailable. No migrations run, no new backend created, storefront unchanged.
- 2026-12-06: chat.md created.
- 2026-12-06: Brief received; Phase 5A foundation built (UI, auth screens, permissions, draft migration, docs). Awaiting Supabase connection.
