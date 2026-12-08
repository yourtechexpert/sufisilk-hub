#!/usr/bin/env bash
set -euo pipefail
# Local-only Postgres. Never reads connection credentials or contacts the live project.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TEMP="$(mktemp -d /tmp/sufisilk-db-test.XXXXXX)"
if [ "$(id -u)" = 0 ]; then chown lovable:lovable "$TEMP"; RUN=(setpriv --reuid=1000 --regid=1000 --clear-groups); else RUN=(); fi
cleanup() { "${RUN[@]}" pg_ctl -D "$TEMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TEMP"; }
trap cleanup EXIT
"${RUN[@]}" initdb -D "$TEMP/data" -A trust -U postgres >/dev/null
"${RUN[@]}" pg_ctl -D "$TEMP/data" -l "$TEMP/server.log" -o "-h '' -k $TEMP -p 55439" -w start >/dev/null
PSQL=(psql -X -v ON_ERROR_STOP=1 -h "$TEMP" -p 55439 -U postgres)
"${PSQL[@]}" -f "$ROOT/src/test/sql/bootstrap.sql" >/dev/null
for f in "$ROOT"/supabase/migrations/*.sql; do
  # Local PostgreSQL has no managed pg_cron module; bootstrap supplies its SQL API contract.
  # Preserve authoritative migrations unchanged; omit only the extension-install line locally.
  if rg -q '^CREATE EXTENSION IF NOT EXISTS pg_cron;$' "$f"; then
    rg -v '^CREATE EXTENSION IF NOT EXISTS pg_cron;$' "$f" | "${PSQL[@]}" >/dev/null
  else "${PSQL[@]}" -f "$f" >/dev/null; fi
done
"${PSQL[@]}" -f "$ROOT/src/test/sql/operations.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/manufacturing.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/sales.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/access-and-events.sql"

# Compete for the same remaining finished unit. One succeeds; the other must fail.
"${PSQL[@]}" -f "$ROOT/src/test/sql/concurrent-order.sql" > "$TEMP/race-a.log" 2>&1 & A=$!
"${PSQL[@]}" -f "$ROOT/src/test/sql/concurrent-order.sql" > "$TEMP/race-b.log" 2>&1 & B=$!
SA=0; SB=0; wait "$A" || SA=$?; wait "$B" || SB=$?
if ! { { [ "$SA" = 0 ] && [ "$SB" != 0 ]; } || { [ "$SA" != 0 ] && [ "$SB" = 0 ]; }; }; then cat "$TEMP/race-a.log" "$TEMP/race-b.log"; exit 1; fi
"${PSQL[@]}" -c "DO \$\$ BEGIN IF (SELECT reserved FROM public.finished_balances WHERE variation_id=(SELECT id FROM public.product_variations WHERE sku='TEST-50'))<>1 THEN RAISE EXCEPTION 'Concurrent reservation failed'; END IF; END \$\$;" >/dev/null
echo "PASS: two concurrent orders cannot reserve the same finished unit"

"${PSQL[@]}" -f "$ROOT/src/test/sql/publication.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/supplier-reconciliation.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/inventory-trace.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/catalogue-tools.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/documents.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/sales-aftercare.sql"
"${PSQL[@]}" -f "$ROOT/src/test/sql/business-gst.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/finished-work-cms.sql"
"${PSQL[@]}" -f "$ROOT/src/test/sql/dashboard-automation.sql"

"${PSQL[@]}" -f "$ROOT/src/test/sql/connected-manufacturing-prices.sql"
