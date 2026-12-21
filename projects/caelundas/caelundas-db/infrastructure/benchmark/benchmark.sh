#!/usr/bin/env bash
# Times the century-scale Caelundas metrics queries on DuckLake, against a throwaway
# copy of the analytical Postgres image. It never touches the developer's own
# containers or volumes: it runs its own compose project on BENCHMARK_PORT.
#
# Phases: load the synthetic calendar at the candidate node size, time the queries
# under the pod-equal limits (2 CPUs, 1 GB), then time them at the candidate size
# (4 CPUs, 6 GB) with a sweep of duckdb.max_memory and duckdb.threads.
#
# Environment (all optional):
#   BENCHMARK_EVENTS     events to generate (default 5000000)
#   BENCHMARK_WARM_RUNS  warm runs per query after the cold first one (default 10)
#   BENCHMARK_PORT       host port for the throwaway Postgres (default 5440)
#   BENCHMARK_OUT        directory for the raw results (default output/caelundas-benchmark)
#   BENCHMARK_KEEP       set to 1 to keep the throwaway project and its volume

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../../../../.." && pwd)"
COMPOSE_FILE="$ROOT/projects/common/persistence/infrastructure/docker/docker-compose.yml"
ENV_FILE="$ROOT/.env"
PROJECT="caelundas-benchmark"
CONTAINER="caelundas-benchmark-postgres"
DATABASE="caelundas_development"
PORT="${BENCHMARK_PORT:-5440}"
EVENTS="${BENCHMARK_EVENTS:-5000000}"
WARM_RUNS="${BENCHMARK_WARM_RUNS:-10}"
OUT="${BENCHMARK_OUT:-$ROOT/output/caelundas-benchmark}"

CANDIDATE_CPUS=4
CANDIDATE_MEMORY=6g
POD_CPUS=2
POD_MEMORY=1g

# The superuser: admins can set duckdb.max_memory and duckdb.threads per session,
# which the project role cannot. The queries run the same either way.
ADMIN_USER="$(grep -E '^POSTGRES_USER=' "$ENV_FILE" | cut -d= -f2- | tr -d '"')"
export PGPASSWORD="$(grep -E '^POSTGRES_PASSWORD=' "$ENV_FILE" | cut -d= -f2- | tr -d '"')"

TMP="$(mktemp -d)"
mkdir -p "$OUT"
RESULTS="$OUT/results.csv"
LOG="$OUT/run.log"

psql_admin() {
  psql -h localhost -p "$PORT" -U "$ADMIN_USER" -d "$DATABASE" -X -q -v ON_ERROR_STOP=1 "$@"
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

# Recreates the throwaway container at the given limits and waits until it is healthy.
start_at() {
  write_override "$1" "$2"
  compose up -d --force-recreate --wait postgres >>"$LOG" 2>&1
  echo "container at $1 CPUs, $2 memory" | tee -a "$LOG"
}

teardown() {
  if [ "${BENCHMARK_KEEP:-0}" != 1 ] && [ -f "$TMP/override.yml" ]; then
    compose down -v --remove-orphans >>"$LOG" 2>&1 || true
  fi
  rm -rf "$TMP"
}
trap teardown EXIT

# One timed session: admin SETs, then the query file repeated (cold, then warm).
# Writes one CSV row per run: phase,cpus,memory,duckdb_max_memory_mb,threads,window,variant,run,ms
measure() {
  local phase="$1" cpus="$2" memory="$3" max_memory="$4" threads="$5"
  local window="$6" from="$7" to="$8" variant="$9" query="${10}"
  local session="$TMP/session.sql" raw="$TMP/raw.txt" runs=$((WARM_RUNS + 1))
  {
    echo "\\set window_from '$from'"
    echo "\\set window_to '$to'"
    echo "SET timezone = 'UTC';"
    echo "SET duckdb.max_memory = '$max_memory';"
    echo "SET duckdb.threads = $threads;"
    echo "\\timing on"
    for _ in $(seq "$runs"); do echo "\\i $HERE/queries/$query"; done
  } >"$session"
  psql_admin -f "$session" >"$raw" 2>>"$LOG"
  local times
  times="$(grep '^Time: ' "$raw" | awk '{print $2}')"
  local count
  count="$(printf '%s\n' "$times" | grep -c . || true)"
  if [ "$count" -ne "$runs" ]; then
    echo "expected $runs timings for $query $window $variant, got $count" >&2
    exit 1
  fi
  printf '%s\n' "$times" | awk -v p="$phase" -v c="$cpus" -v m="$memory" -v mm="$max_memory" \
    -v t="$threads" -v w="$window" -v v="$variant" \
    '{ print p "," c "," m "," mm "," t "," w "," v "," NR "," $1 }' >>"$RESULTS"
}

# Every window and variant at one configuration.
measure_matrix() {
  local phase="$1" cpus="$2" memory="$3" max_memory="$4" threads="$5"
  local window from to
  for window in year decade century; do
    case "$window" in
      year) from=2030-01-01 to=2031-01-01 ;;
      decade) from=2030-01-01 to=2040-01-01 ;;
      century) from=1950-01-01 to=2050-01-01 ;;
    esac
    measure "$phase" "$cpus" "$memory" "$max_memory" "$threads" "$window" "$from" "$to" events children-by-events.sql
    measure "$phase" "$cpus" "$memory" "$max_memory" "$threads" "$window" "$from" "$to" start children-by-start.sql
  done
  echo "measured $phase $cpus CPUs, $memory, max_memory ${max_memory}MB, threads $threads" | tee -a "$LOG"
}

load() {
  echo "loading $EVENTS events" | tee -a "$LOG"
  psql_admin -f "$HERE/schema.sql" >>"$LOG" 2>&1
  psql_admin -f "$HERE/seed-tags.sql" >>"$LOG" 2>&1
  psql_admin -f "$HERE/seed-edges.sql" >>"$LOG" 2>&1
  psql_admin -v events="$EVENTS" -f "$HERE/generate.sql" >>"$LOG" 2>&1
  # The ingest writes DuckLake files, so it gets a larger DuckDB budget than the
  # timed queries; the timed data is the same either way.
  {
    echo "SET duckdb.max_memory = '1024';"
    echo "SET duckdb.threads = $CANDIDATE_CPUS;"
    echo "\\timing on"
    echo "\\i $HERE/ingest.sql"
  } >"$TMP/ingest-session.sql"
  psql_admin -f "$TMP/ingest-session.sql" >>"$LOG" 2>&1
  echo "loaded" | tee -a "$LOG"
}

facts() {
  psql_admin -At -c "select 'events ' || count(*) from benchmark.calendar_events" \
    -c "select 'links ' || count(*) from benchmark.calendar_event_tags" \
    -c "select 'tags_per_event_mean ' || round(avg(n)::numeric, 2) from (select count(*) n from benchmark.calendar_event_tags group by calendar_event_id) x" \
    -c "select 'tags_per_event_p50 ' || percentile_cont(0.5) within group (order by n) from (select count(*) n from benchmark.calendar_event_tags group by calendar_event_id) x" \
    -c "select 'tags_per_event_p95 ' || percentile_cont(0.95) within group (order by n) from (select count(*) n from benchmark.calendar_event_tags group by calendar_event_id) x" \
    -c "select 'heap_bytes ' || pg_total_relation_size('benchmark.calendar_event_tags') + pg_total_relation_size('benchmark.calendar_events')" \
    | tee -a "$OUT/facts.txt"
  docker exec "$CONTAINER" du -sb /var/lib/postgresql/ducklake | tee -a "$OUT/facts.txt"
}

main() {
  : >"$LOG"
  echo "phase,cpus,memory,duckdb_max_memory_mb,threads,window,variant,run,ms" >"$RESULTS"
  start_at "$CANDIDATE_CPUS" "$CANDIDATE_MEMORY"
  load
  facts

  start_at "$POD_CPUS" "$POD_MEMORY"
  measure_matrix pod "$POD_CPUS" "$POD_MEMORY" 24 2

  start_at "$CANDIDATE_CPUS" "$CANDIDATE_MEMORY"
  local max_memory threads
  for max_memory in 24 256 1024 2048; do
    for threads in 2 4; do
      measure_matrix candidate "$CANDIDATE_CPUS" "$CANDIDATE_MEMORY" "$max_memory" "$threads"
    done
  done
  echo "results: $RESULTS"
}

main "$@"
