#!/usr/bin/env bash
# Times the calendarEvents GraphQL query on the analytical tables against a started
# caelundas-api, on a throwaway analytical Postgres in its own compose project. The
# README beside this script lists the phases and the environment variables.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../../../../.." && pwd)"
API_ROOT="$ROOT/projects/caelundas/caelundas-api"
DB_BENCHMARK="$ROOT/projects/caelundas/caelundas-db/infrastructure/benchmark"
COMPOSE_FILE="$ROOT/projects/common/persistence/infrastructure/docker/docker-compose.yml"
PROJECT="caelundas-api-benchmark"
CONTAINER="caelundas-api-benchmark-postgres"
DATABASE="caelundas_development"
PORT="${BENCHMARK_PORT:-5450}"
API_PORT="${BENCHMARK_API_PORT:-6180}"
LIGHTSHIP_PORT="${BENCHMARK_LIGHTSHIP_PORT:-9180}"
EVENTS="${BENCHMARK_EVENTS:-5000000}"
WARM_RUNS="${BENCHMARK_WARM_RUNS:-10}"
OUT="${BENCHMARK_OUT:-$ROOT/output/caelundas-api-benchmark}"
PHASES="${*:-load measure}"

# The load runs on a roomier container than the pod; the timed runs use the pod's
# limits, which the two candidate configurations below set.
LOAD_CPUS=2
LOAD_MEMORY=2g
POD_CPUS=2
# Each candidate: its container memory and the duckdb.max_memory cap in MB that the
# API reads for every DuckLake session.
CANDIDATES=("A 1g 96" "B 2g 384")

ADMIN_USER="$(grep -E '^POSTGRES_USER=' "$ROOT/.env" | cut -d= -f2- | tr -d '"')"
export PGPASSWORD="$(grep -E '^POSTGRES_PASSWORD=' "$ROOT/.env" | cut -d= -f2- | tr -d '"')"
ROLE_PASSWORD="$(grep -E '^CAELUNDAS_POSTGRES_PASSWORD=' "$API_ROOT/configuration/.env.default" | cut -d= -f2- | tr -d '"')"

TMP="$(mktemp -d)"
RESULTS="$OUT/results.csv"
LOG="$OUT/run.log"
API_PID=""

admin_psql() {
  psql -h localhost -p "$PORT" -U "$ADMIN_USER" -d "$DATABASE" -X -q -v ON_ERROR_STOP=1 "$@"
}

role_psql() {
  PGPASSWORD="$ROLE_PASSWORD" psql -h localhost -p "$PORT" -U caelundas_username -d "$DATABASE" \
    -X -q -v ON_ERROR_STOP=1 "$@"
}

write_override() {
  cat >"$TMP/override.yml" <<EOF
services:
  postgres:
    container_name: $CONTAINER
    ports: !override
      - "$PORT:5432"
    cpus: $1
    mem_limit: $2
    memswap_limit: $2
EOF
}

compose() {
  docker compose -p "$PROJECT" -f "$COMPOSE_FILE" -f "$TMP/override.yml" "$@"
}

# Recreates the throwaway container at the given limits, on the same volume.
start_at() {
  write_override "$1" "$2"
  compose up -d --force-recreate --wait postgres >>"$LOG" 2>&1
  echo "container at $1 CPUs, $2 memory" | tee -a "$LOG"
}

teardown() {
  stop_api
  if [ "${BENCHMARK_KEEP:-0}" != 1 ] && [ -f "$TMP/override.yml" ]; then
    compose down -v --remove-orphans >>"$LOG" 2>&1 || true
  fi
  rm -rf "$TMP"
}
trap teardown EXIT

# The caelundas-db migrations, as `nx run caelundas-db:migration:run` runs them, against
# the throwaway database.
migrate() {
  (
    cd "$ROOT/projects/caelundas/caelundas-db"
    exec env \
      CAELUNDAS_POSTGRES_HOST=localhost \
      CAELUNDAS_POSTGRES_PORT="$PORT" \
      CAELUNDAS_POSTGRES_USERNAME=caelundas_username \
      CAELUNDAS_POSTGRES_PASSWORD="$ROLE_PASSWORD" \
      CAELUNDAS_POSTGRES_DATABASE="$DATABASE" \
      CAELUNDAS_POSTGRES_SCHEMA=caelundas \
      SWC_NODE_PROJECT=configuration/tsconfig.json \
      node --import @swc-node/register/esm-register node_modules/typeorm/cli.js \
      migration:run -d src/modules/database/data-source.constants.ts
  ) >>"$LOG" 2>&1
  echo "migrated" | tee -a "$LOG"
}

load() {
  echo "loading $EVENTS events" | tee -a "$LOG"
  start_at "$LOAD_CPUS" "$LOAD_MEMORY"
  migrate
  admin_psql -f "$DB_BENCHMARK/schema.sql" >>"$LOG" 2>&1
  admin_psql -f "$DB_BENCHMARK/seed-tags.sql" >>"$LOG" 2>&1
  admin_psql -f "$DB_BENCHMARK/seed-edges.sql" >>"$LOG" 2>&1
  admin_psql -v events="$EVENTS" -f "$DB_BENCHMARK/generate.sql" >>"$LOG" 2>&1
  admin_psql -f "$HERE/load.sql" >>"$LOG" 2>&1
  # The ingest runs the same procedure pg_cron runs every minute, once, now. The
  # measure phase then reads what it leaves in the analytical copies.
  {
    echo "\\timing on"
    echo "\\i $HERE/ingest.sql"
  } >"$TMP/ingest-session.sql"
  role_psql -f "$TMP/ingest-session.sql" >>"$LOG" 2>&1
  facts
  echo "loaded" | tee -a "$LOG"
}

facts() {
  admin_psql -At -c "select 'events ' || count(*) from caelundas.calendar_events" \
    -c "select 'links ' || count(*) from caelundas.calendar_event_tags" \
    -c "select 'tags ' || count(*) from caelundas.tags" \
    -c "select 'analytical_events ' || count(*) from caelundas_analytical.calendar_events" \
    -c "select 'analytical_links ' || count(*) from caelundas_analytical.calendar_event_tags" \
    -c "select 'analytical_tag_trees ' || count(*) from caelundas_analytical.tag_trees" |
    tee "$OUT/facts.txt"
  docker exec "$CONTAINER" du -sb /var/lib/postgresql/data/ducklake | tee -a "$OUT/facts.txt" || true
}

# Starts the API on the throwaway database, and waits until it answers.
start_api() {
  (
    cd "$API_ROOT"
    exec env \
      CAELUNDAS_POSTGRES_HOST=localhost \
      CAELUNDAS_POSTGRES_PORT="$PORT" \
      CAELUNDAS_POSTGRES_USERNAME=caelundas_username \
      CAELUNDAS_POSTGRES_PASSWORD="$ROLE_PASSWORD" \
      CAELUNDAS_POSTGRES_DATABASE="$DATABASE" \
      CAELUNDAS_POSTGRES_SCHEMA=caelundas \
      CAELUNDAS_API_PORT="$API_PORT" \
      CAELUNDAS_API_LIGHTSHIP_PORT="$LIGHTSHIP_PORT" \
      CAELUNDAS_API_CORS_ORIGINS= \
      SWC_NODE_PROJECT=configuration/tsconfig.json \
      node --import @swc-node/register/esm-register src/caelundas-api.ts
  ) >>"$OUT/api.log" 2>&1 &
  API_PID=$!
  for _ in $(seq 120); do
    if curl -sf -H 'content-type: application/json' --data '{"query":"{ health }"}' \
      "http://localhost:$API_PORT/graphql" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done
  echo "the API did not answer on $API_PORT" >&2
  exit 1
}

stop_api() {
  if [ -n "$API_PID" ]; then
    kill "$API_PID" 2>/dev/null || true
    wait "$API_PID" 2>/dev/null || true
    API_PID=""
  fi
}

# The one query; each shape under requests/ is a set of its variables.
QUERY='query Benchmark(
  $filtering: [FilterItemInput!]
  $grouping: [[String!]!]
  $pagination: PaginationInput
  $selection: [SelectionItemInput!]
) {
  calendarEvents(
    filtering: $filtering
    grouping: $grouping
    pagination: $pagination
    selection: $selection
  ) {
    timezone
    values {
      metric
      value
    }
    eventPage {
      totalCount
      nodes {
        name
        start
        end
      }
    }
    groupPage {
      totalCount
      nodes {
        key
        label
        values {
          metric
          value
        }
      }
    }
  }
}'

# One GraphQL request. Appends a CSV row: candidate,window,shape,run,seconds,status,message.
# The run is 0 for the cold run (the first on a freshly started API), 1 to N warm.
time_query() {
  local candidate="$1" window="$2" shape="$3" run="$4" from="$5" to="$6"
  local variables="$TMP/variables.json" request="$TMP/request.json" body="$TMP/body.json"
  sed -e "s/__FROM__/$from/g" -e "s/__TO__/$to/g" "$HERE/requests/$shape.json" >"$variables"
  jq -n --arg query "$QUERY" --slurpfile vars "$variables" \
    '{query: $query, variables: $vars[0]}' >"$request"
  local seconds curl_status=0 message status
  rm -f "$body"
  # A transport failure (the API down, a timeout) is a failed sample, not an abort.
  seconds="$(curl -sS --max-time 900 -o "$body" -w '%{time_total}' \
    -H 'content-type: application/json' --data-binary "@$request" \
    "http://localhost:$API_PORT/graphql")" || curl_status=$?
  if [ "$curl_status" -ne 0 ]; then
    status="transport"
    message="curl exit $curl_status"
  else
    message="$(jq -r '.errors[0].message // empty' "$body" 2>/dev/null | tr -d '",' | tr '\n' ' ' | cut -c1-160)"
    if [ -n "$message" ]; then
      status="error"
    elif jq -e '.data.calendarEvents' "$body" >/dev/null 2>&1; then
      status="ok"
    else
      status="error"
      message="no data in the response"
    fi
  fi
  echo "$candidate,$window,$shape,$run,$seconds,$status,\"$message\"" >>"$RESULTS"
  echo "$candidate $window $shape run $run: ${seconds}s $status $message" | tee -a "$LOG"
}

# Every window and request shape at one candidate, one fresh API per shape and window.
measure_candidate() {
  local candidate="$1" memory="$2" max_memory="$3"
  start_at "$POD_CPUS" "$memory"
  admin_psql -c "alter database $DATABASE set duckdb.max_memory = '${max_memory}MB'" >>"$LOG" 2>&1
  local seen
  seen="$(role_psql -Atc "select current_setting('duckdb.max_memory')")"
  echo "candidate $candidate: $POD_CPUS CPUs, $memory, duckdb.max_memory $seen" | tee -a "$LOG"
  local window from to shape run
  for window in year decade century; do
    case "$window" in
      year) from=2030-01-01 to=2030-12-31 ;;
      decade) from=2030-01-01 to=2039-12-31 ;;
      century) from=1950-01-01 to=2049-12-31 ;;
    esac
    for shape in events tag-filter group-1 group-2 heavy heavy-grouped; do
      start_api
      for run in $(seq 0 "$WARM_RUNS"); do
        time_query "$candidate" "$window" "$shape" "$run" "$from" "$to"
      done
      stop_api
    done
  done
}

# Summary per candidate, window and shape: the cold run, then the warm p50 and p95
# over the successful warm runs (nearest rank), and how many warm runs failed.
summarise() {
  python3 - "$RESULTS" "$OUT/summary.csv" <<'PY'
import csv
import math
import sys
from collections import defaultdict

groups = defaultdict(lambda: {"cold": "", "warm": [], "failed": 0})
for row in csv.DictReader(open(sys.argv[1])):
    group = groups[(row["candidate"], row["window"], row["shape"])]
    if row["run"] == "0":
        group["cold"] = f'{float(row["seconds"]):.3f},{row["status"]}'
    elif row["status"] == "ok":
        group["warm"].append(float(row["seconds"]))
    else:
        group["failed"] += 1

def nearest_rank(values, quantile):
    return values[max(0, math.ceil(quantile * len(values)) - 1)]

with open(sys.argv[2], "w") as out:
    out.write("candidate,window,shape,cold_seconds,cold_status,warm_p50_seconds,warm_p95_seconds,warm_failed\n")
    for (candidate, window, shape), group in groups.items():
        warm = sorted(group["warm"])
        p50 = f"{nearest_rank(warm, 0.5):.3f}" if warm else ""
        p95 = f"{nearest_rank(warm, 0.95):.3f}" if warm else ""
        out.write(f'{candidate},{window},{shape},{group["cold"]},{p50},{p95},{group["failed"]}\n')
PY
  echo "summary: $OUT/summary.csv" | tee -a "$LOG"
}

main() {
  mkdir -p "$OUT"
  : >"$LOG"
  : >"$OUT/api.log"
  for phase in $PHASES; do
    case "$phase" in
      load) load ;;
      measure)
        echo "candidate,window,shape,run,seconds,status,message" >"$RESULTS"
        {
          echo "date $(date -u +%Y-%m-%dT%H:%M:%SZ)"
          echo "machine $(sysctl -n machdep.cpu.brand_string) $(sysctl -n hw.memsize) bytes RAM"
          echo "docker $(docker version --format '{{.Server.Version}}')"
        } >"$OUT/hardware.txt"
        for candidate in "${CANDIDATES[@]}"; do
          read -r name memory max_memory <<<"$candidate"
          measure_candidate "$name" "$memory" "$max_memory"
        done
        summarise
        ;;
      *)
        echo "unknown phase $phase: load, measure" >&2
        exit 1
        ;;
    esac
  done
  echo "results: $RESULTS"
}

main
