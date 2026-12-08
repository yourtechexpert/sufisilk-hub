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
- Write RPCs delegate to checked private-schema definer implementations and log to `audit_logs`; no direct client write policies. Why: authorized audited writes without exposed elevated implementations.
- Applied SQL history lives only in tool-managed `supabase/migrations/`; `database/migrations/` is an unapplied historical draft. Why: one authoritative shared migration history.
- Future modules live only in `src/lib/nav.ts` without `to`; they render the "not yet available" page. Never fake functionality or data.
- Design: neutral admin palette with plum/gold brand tokens (`brand-plum`, `brand-gold`) in src/styles.css; Inter + Cormorant Garamond wordmark.
- Keep chat.md, roadmap.md and README.md current after each task.
- Validate browser connection configuration before creating a client; configured never means verified. Why: prevent accidental wrong-project or privileged-key use.
- Use visibleNav for both sidebar and global search, and AccessGate for sensitive presentation; retain DB enforcement. Why: discovery and direct-page access must be consistent.
- Use DataTable for bounded staff/audit pages and CSV preview; remote business searches are debounced and paginated. Why: reusable controls must not load all records.
- Keep CSV parsing/validation in import-export.ts using Papa Parse and neutralize spreadsheet formulas on every generated CSV. Why: faithful parsing and safe downloads.
- Keep file-validation.ts as preflight only; storage must independently validate and authorize uploads. Why: browser checks are not a security boundary.
- Use pageHead in every content route. Why: private page-specific metadata stays consistent.
- Clear query caches on user changes and reject stale staff responses. Why: one session must never display another account's cached records.
- Future schema work separates staff role assignments from editable profiles and uses controlled provisioning plus serialized last-owner protection. Why: the original draft is unapplied and unsafe to execute unchanged.
- Optional DataTable selection is controlled by the caller and page-bounded; CSV subset validation retains original row numbers and scans full-file duplicates. Why: bulk controls must not imply authorization or silently skip validation context.
- Use UnsavedChangesDialog for volatile file workflows, with TanStack blocking and beforeunload; clearing the preview explicitly releases the guard. Why: navigation must not silently discard local work.
- Monetary inputs preserve decimal text and convert through money.ts to safe integer minor units; never save floating-point rupee amounts. Why: future modules need exact paise arithmetic without speculative commercial operations.
- Render connection-dependent presentation only after hydration with a stable loading state. Why: browser configuration may differ from SSR configuration and must not cause mismatched first renders.
- BarcodePrinting is an independent manual Code 128 tool; approved record lookups/assignments remain database-authorized work. Why: printing an identifier neither proves uniqueness nor grants business access.
- Keep exact material conversions/costing and explicit public catalogue projections in client-safe pure modules. Why: domain tests can run before schema approval, while public responses never spread private fields.

- Use the generated Supabase browser client for both UI sessions and server-function bearer attachment. Why: one session prevents authenticated RPC mismatch.
- Core draft modules share CoreRecordsPage and typed schemas/functions, with bounded reads and expected-revision writes. Why: consistent forms and no silent overwrites.
- Keep storefront source snapshots under docs/migration, never imported into runtime; reconciliation preserves source identifiers/text but never approves source prices or generated stock. Why: safe reviewed migration, not a second authoritative catalogue.

- Stock operations update balances, immutable ledgers and private valuations transactionally with row locks and retry keys. Why: prevent overselling, duplicate receipts and cost drift.
- Batch starts snapshot recipes; only final QC approval adds finished stock. Why: preserve traceability and cost provenance.
- Only explicit public catalogue/content read RPCs are anonymously callable in hub_private; content projects reviewed published-visible fields only. Why: keep drafts and private sources inaccessible.
- Run SQL lifecycle tests only with scripts/test-database.sh in disposable local PostgreSQL. Why: never seed production for verification.

- Supplier links carry random fragment capabilities, store only private hashes, and pass through service-only verified scoped access. Why: one-supplier disclosure with no token in page requests or reference-price edits.
- Lot tracking is opt-in only at zero stock; traced movements wrap the existing valuation ledger atomically. Why: preserve untracked history and prevent lot/total drift.
- Counts snapshot balance plus modification time before authorized posting. Why: reject stale reconciliation instead of overwriting intervening stock changes.
- Catalogue details merge under content.hub_catalogue; bounded batches retain revisions and draft status. Why: preserve source content without silent approvals.
- Issued invoice snapshots and financial-year sequences are immutable; legal details must be supplied, and accounting credits do not alter payments. Why: traceable documents without invented compliance.
- PDFs preserve text, reject unsupported glyphs and separate preparation from download clicks. Why: no truncation or lost browser activation.
- Return receipt and QC precede sellable restock/refund entitlement; COD entries reconcile gross, fees and bank net. Why: avoid uninspected stock and simulated settlements.

- WorkRecordsPage uses typed per-kind schemas mirrored by checked SQL guards and immutable prior versions; approval changes require a draft. Why: reusable private workflows must not bypass review or leak other domains.
- Finished count posting compares balance revision, quantity and reservations; all finished list projections are inventory-authorized RPCs. Why: no stale overwrite or unrelated catalogue permission dependency.
- Internal automation uses an hourly pg_cron dispatcher and durable transaction-locked queue with dedupe keys, bounded retries and sanitized retained failures. Why: jobs survive closed browsers without invented provider outcomes.
- Node hosting uses `HUB_BUILD_TARGET=node` (`build:node`, output `.output-node/`) while the default build stays Workers. Why: Hostinger needs Node without breaking the Lovable preview.

- Manufacturing views reuse materials/stock/quotes/lots; estimates use warehouse weighted values and QC posts accepted units to both balance and ledger. Why: no duplicate stock or planned-output overstatement.
- Order creation selects approved channel quantity tiers and snapshots price/tax provenance. Why: later price changes must not rewrite history.
- navigation-audit counts every entry; consolidate genuine duplicates with permanent old-path redirects and retain unfinished entries. Why: honest coverage without broken bookmarks.
