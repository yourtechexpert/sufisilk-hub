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
| File | Purpose |
|------|---------|
| Create_SUFISILK_Business_Hub_pasted.md (upload, 2026-12-06) | Full brief: architecture, design, module list, Phase 5A scope, product rules, security, roadmap, execution instructions |
| roadmap.md | Phase list + 5A checklist |
| README.md | Structure, DB architecture, migration strategy |
| database/migrations/20261206000000_phase5a_foundation.sql | Draft foundation SQL (NOT applied) |

## Built so far (Phase 5A, 2026-12-06) — verified in browser + tests
- Admin shell: collapsible sidebar with ALL modules (future ones marked "Soon" → "not yet available" page with phase), header with breadcrumbs, Ctrl+K page search, notification center (empty), dark/light toggle (persists), profile menu.
- Pages: Dashboard (honest empty states, system status, channel status), Activity logs, Notifications, System settings (business, branding, security, preferences), Staff (role/status management), Roles & permissions matrix.
- Auth screens: login, forgot password, reset password (12+ chars, letter+number). No public registration. Protected layout: requires session + active staff once DB is connected; otherwise "Access pending".
- Setup mode: until Supabase is connected the Hub is viewable read-only with a clear banner; sign-in disabled.
- 9 roles + 27 permissions (src/lib/permissions.ts, mirrored in SQL). Tests: src/test/permissions.test.ts (pass).
- Draft migration: staff_members, role_permissions, business_settings, audit_logs; RLS on all; explicit grants; checked RPCs; owner auto-provisioned to Super Admin only after email verification.

## Pending / next
1. **WAITING ON OWNER:** connect the existing Supabase project (Lovable → Settings → General → External Supabase → Connect; workspace owner/admin must first link the Supabase organization).
2. Then: inspect live schema, avoid duplicates, adapt + apply migration, point `src/lib/supabase.ts` at the connected client config, disable open sign-ups, verify owner login, run auth security checks.
3. Owner reviews design/DB/auth. **Stop after Phase 5A** — do not start 5B until approved.

## Errors / bugs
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
- 2026-12-06: chat.md created.
- 2026-12-06: Brief received; Phase 5A foundation built (UI, auth screens, permissions, draft migration, docs). Awaiting Supabase connection.
