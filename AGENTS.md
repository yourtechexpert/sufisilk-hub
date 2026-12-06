<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (SUFISILK Business Hub)
- Backend is the existing external Supabase project `pbgenliimnwzltvdzirt`; never enable Lovable Cloud or create another project. Why: one shared DB with the storefront.
- Permissions are enforced in the DB (RLS + `has_permission()` + checked RPCs); `src/lib/permissions.ts` only mirrors it for UI. Keep both in sync. Why: hidden nav is not security.
- Client writes go through security-definer RPCs that log to `audit_logs`; no direct insert/update policies. Why: audited, validated admin changes.
- SQL lives in `database/migrations/` until the external project is connected and inspected. Why: no migration may run before schema inspection.
- Future modules live only in `src/lib/nav.ts` without `to`; they render the "not yet available" page. Never fake functionality or data.
- Design: neutral admin palette with plum/gold brand tokens (`brand-plum`, `brand-gold`) in src/styles.css; Inter + Cormorant Garamond wordmark.
- Keep chat.md, roadmap.md and README.md current after each task.
