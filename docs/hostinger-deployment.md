# GitHub → Hostinger deployment guide (prepared, NOT executed)

Target: `https://hub.sufisilk.com`. Nothing has been deployed.

## 1. Requirements
- Hostinger plan with persistent Node.js apps (Business/Cloud or VPS). Node `^20.19.0 || >=22.12.0`.
- GitHub repository connected to this Lovable project.

## 2. Environment variables (set in Hostinger, never committed)
| Name | Purpose |
| --- | --- |
| `HUB_BUILD_TARGET=node` | Selects the Node server build |
| `VITE_SUPABASE_URL` | `https://pbgenliimnwzltvdzirt.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public (anon) key only |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Same values for server functions |
| `SUPABASE_SERVICE_ROLE_KEY` | Only if server-side supplier links are used; keep secret |
| `PORT` | Provided by Hostinger |
Never expose the service role key with a `VITE_` prefix.

## 3. Build and start
```
npm ci
npm run build:node      # output: .output-node/
npm run start:node
```
Hostinger "Node.js app": build command `npm ci && npm run build:node`, start command `npm run start:node`.

## 4. Subdomain and HTTPS
1. hPanel → Domains → add subdomain `hub` on sufisilk.com, point it to the Node app.
2. Enable the free SSL certificate and force HTTPS.
3. In Supabase Auth → URL configuration: Site URL `https://hub.sufisilk.com`; add redirect `https://hub.sufisilk.com/reset-password`.

## 5. Database connectivity
The app talks to Supabase over HTTPS only; no database port needs opening. Verify after start: sign in, open Administration → System health; every check should pass.

## 6. Background tasks
Automation runs inside the database (pg_cron, hourly). No Hostinger cron job is needed; check Administration → Automation.

## 7. Backups
- Database: Supabase daily backups (plan-dependent); additionally export with `pg_dump` monthly and keep off-site.
- Files: private storage buckets `media` and `private-documents` — download periodically.
- Code: the GitHub repository is the source of record.
Restore drills have not been performed.

## 8. Deployment verification checklist
- `/login` loads over HTTPS with the Hub title.
- Sign in, dashboard loads, System health all green.
- Password reset email link returns to hub.sufisilk.com.
- A PDF document downloads.

## 9. Rollback
Redeploy the previous Git commit (Hostinger → Deployments → previous build, or check out the prior tag and rebuild). Database migrations are forward-only; never roll back schema without a reviewed reverse migration.


## Latest local verification (8 December 2026)
Both production targets compile; `start:node` serves `/login` with HTTP 200 locally. This is not a Hostinger deployment or production acceptance. The Hub now includes manufacturing/material/cost and connected report routes plus `/api/public/content`; do not connect the live storefront without separate authorization. System health verifies specific access checks, not comprehensive migration/security/backup acceptance. Restore drills, actual email/provider delivery and signed-in production acceptance remain unverified.
