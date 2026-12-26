#!/usr/bin/env bash
# Times dictionary search on DuckLake, on rows copied from a loaded Lexico database,
# in a throwaway analytical Postgres in its own compose project. The source is only
# read. The README beside this script lists the environment variables.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../../../../.." && pwd)"
COMPOSE_FILE="$ROOT/projects/common/persistence/infrastructure/docker/docker-compose.yml"
ENV_FILE="$ROOT/.env"
PROJECT="lexico-benchmark"
CONTAINER="lexico-benchmark-postgres"
DATABASE="lexico_development"
PORT="${BENCHMARK_PORT:-5441}"
COPIES="${BENCHMARK_COPIES:-1}"
WARM_RUNS="${BENCHMARK_WARM_RUNS:-10}"
OUT="${BENCHMARK_OUT:-$ROOT/output/lexico-benchmark}"

# The source database, named as every Lexico program names it.
SOURCE_HOST="${LEXICO_POSTGRES_HOST:-localhost}"
SOURCE_PORT="${LEXICO_POSTGRES_PORT:-5432}"
SOURCE_DATABASE="${LEXICO_POSTGRES_DATABASE:-lexico_development}"
SOURCE_USERNAME="${LEXICO_POSTGRES_USERNAME:-lexico_username}"
SOURCE_PASSWORD="${LEXICO_POSTGRES_PASSWORD:-lexico_password}"
SOURCE_SCHEMA="${LEXICO_POSTGRES_SCHEMA:-lexico}"

ADMIN_USER="$(grep -E '^POSTGRES_USER=' "$ENV_FILE" | cut -d= -f2- | tr -d '"')"
ADMIN_PASSWORD="$(grep -E '^POSTGRES_PASSWORD=' "$ENV_FILE" | cut -d= -f2- | tr -d '"')"

# The searches: an ambiguous prefix, an enclitic, a misspelling, and an English word.
TERMS=(am puellamque bellun love)
PART_OF_SPEECH=noun
# The embedding sizes `means` is timed at.
VECTOR_SIZES=(256 512 1024)
# Where `measure` reads its query files, and what a run does before its commit.
QUERIES="$HERE/queries"
EPILOGUE=""

TMP="$(mktemp -d)"
mkdir -p "$OUT"
RESULTS="$OUT/results.csv"
SUMMARY="$OUT/summary.md"
LOG="$OUT/run.log"

psql_admin() {
  PGPASSWORD="$ADMIN_PASSWORD" psql -h localhost -p "$PORT" -U "$ADMIN_USER" -d "$DATABASE" -X -q -v ON_ERROR_STOP=1 "$@"
}

psql_source() {
  PGPASSWORD="$SOURCE_PASSWORD" PGOPTIONS='-c default_transaction_read_only=on' \
    psql -h "$SOURCE_HOST" -p "$SOURCE_PORT" -U "$SOURCE_USERNAME" -d "$SOURCE_DATABASE" -X -q -v ON_ERROR_STOP=1 "$@"
}

compose() {
  docker compose -p "$PROJECT" -f "$COMPOSE_FILE" -f "$TMP/override.yml" "$@"
}

# The Compose file already sets the 2 CPUs and 3 GB; this adds no swap.
start() {
  cat >"$TMP/override.yml" <<YAML
services:
  postgres:
    container_name: $CONTAINER
    ports: !override
      - "$PORT:5432"
    memswap_limit: 3g
YAML
  compose up -d --no-build --force-recreate --wait postgres >>"$LOG" 2>&1
}

teardown() {
  if [ "${BENCHMARK_KEEP:-0}" != 1 ] && [ -f "$TMP/override.yml" ]; then
    compose down -v --remove-orphans >>"$LOG" 2>&1 || true
  fi
  rm -rf "$TMP"
}
trap teardown EXIT

# Streams one source query into its staging table.
stage() {
  local table="$1" query="$2"
  psql_source -c "copy ($query) to stdout" | psql_admin -c "copy benchmark.$table from stdin"
}

load() {
  echo "loading from $SOURCE_HOST:$SOURCE_PORT, $COPIES copies" | tee -a "$LOG"
  psql_admin -f "$HERE/schema.sql" >>"$LOG" 2>&1
  stage lexemes "select id, lemma, disambiguator, part_of_speech::text, first_letter, frequency from $SOURCE_SCHEMA.lexemes"
  stage inflections "select id, lexeme_id, type, declension::text, conjugation::text, gender::text, degree::text, adverb_type::text, \"case\"::text from $SOURCE_SCHEMA.inflections"
  stage words "select id, data from $SOURCE_SCHEMA.words"
  stage word_lexemes "select id, word_id, lexeme_id from $SOURCE_SCHEMA.word_lexemes"
  stage translations "select id, lexeme_id, data, translate(strip(to_tsvector('english', data))::text, '''', '') from $SOURCE_SCHEMA.translations"
  # The ingest writes DuckLake files with a larger budget than the timed queries.
  psql_admin -v copies="$COPIES" \
    -c "select ducklake.raw_query('SET memory_limit = ''256MB''')" \
    -f "$HERE/ingest.sql" -f "$HERE/functions.sql" -f "$HERE/indexes.sql" >>"$LOG" 2>&1
}

facts() {
  local table
  {
    echo "date $(date -u +%Y-%m-%d), source $SOURCE_HOST:$SOURCE_PORT, copies $COPIES"
    for table in lexemes inflections words word_lexemes translations; do
      psql_admin -At -c "select '$table ' || count(*) || ' copied ' || (select count(*) from benchmark.${table}_copied) from benchmark.$table"
    done
    psql_admin -At -c "select 'manual lexemes ' || count(*) from benchmark.lexemes where disambiguator = 100"
    psql_admin -At -c "select 'max_memory ' || current_setting('duckdb.max_memory') || ', duckdb.threads ' || current_setting('duckdb.threads') || ', ducklake.threads ' || current_setting('ducklake.threads')"
    docker exec "$CONTAINER" du -sb /var/lib/postgresql/data/ducklake | awk '{print "ducklake bytes " $1}'
  } | tee "$OUT/facts.txt"
}

# What AnalyticalIngestService.query (@codebase/persistence) runs in a transaction before its query.
prologue() {
  cat <<'SQL'
begin;
set local search_path to lexico_analytical;
set local statement_timeout = '30s';
select ducklake.raw_query(format('SET memory_limit = %L', current_setting('duckdb.max_memory')));
do $spill$
declare spill text;
begin
    select configured['directory']::text into spill
    from ducklake.query('select current_setting(''temp_directory'') as directory') as configured;
    if coalesce(spill, '') = '' then
        perform ducklake.raw_query(
            format('SET temp_directory = %L', current_setting('ducklake.default_table_path') || '/.spill')
        );
    end if;
end
$spill$;
SQL
}

# A query file as psql sends it: without its semicolon, so `\bind` can follow.
statement() {
  sed '$ s/;$//' "$QUERIES/$1.sql"
}

# One session: the first run, then the warm ones, with bound values. A run's time is
# what one call costs: `find`, in two steps, then `begin` through `commit`. Reports
# each run's time, the backend's peak resident memory and the first run's result size.
measure() {
  local query="$1" term="$2" binding="$3" find="${4:-}" find_binding="${5:-}"
  local session="$TMP/session.sql" raw="$TMP/raw.txt" rows="$TMP/rows.txt" runs=$((WARM_RUNS + 1))
  local run
  {
    printf '%s\n' '\pset format unaligned' '\pset tuples_only on' '\o /dev/null'
    for run in $(seq "$runs"); do
      printf '%s\n' '\echo run' '\timing on'
      if [ -n "$find" ]; then
        printf '%s\n' "$(statement "$find")" "$find_binding \\gset"
      fi
      prologue
      if [ "$run" -eq 1 ]; then echo "\\o $rows"; fi
      printf '%s\n' "$(statement "$query")" "$binding \\g" '\o /dev/null' "$EPILOGUE" 'commit;' '\timing off'
    done
    echo "\\o $TMP/peak.txt"
    echo "select (regexp_match(pg_read_file('/proc/' || pg_backend_pid() || '/status'), 'VmHWM:\\s+(\\d+)'))[1];"
  } >"$session"
  psql_admin -f "$session" >"$raw" 2>>"$LOG"

  local times
  times="$(awk '/^run$/ {if (n++) print sum; sum = 0} /^Time: / {sum += $2} END {if (n) print sum}' "$raw")"
  if [ "$(printf '%s\n' "$times" | grep -c .)" -ne "$runs" ]; then
    echo "expected $runs timings for $query $term" >&2
    exit 1
  fi
  printf '%s\n' "$times" | awk -v q="${find:+$find+}$query" -v t="$term" '{ print q "," t "," NR "," $1 }' >>"$RESULTS"

  local first median p95 peak size
  first="$(printf '%s\n' "$times" | head -1)"
  # Over the warm runs, by nearest rank: with 10 runs the p95 is the slowest.
  median="$(printf '%s\n' "$times" | tail -n +2 | sort -g | awk '{v[NR]=$1} END {print (v[int((NR+1)/2)] + v[int(NR/2)+1]) / 2}')"
  p95="$(printf '%s\n' "$times" | tail -n +2 | sort -g | awk '{v[NR]=$1} END {r=NR*0.95; print v[r==int(r)?r:int(r)+1]}')"
  peak="$(awk '{printf "%d", $1 / 1024}' "$TMP/peak.txt")"
  case "$query" in
    *groups) size="$(awk -F'|' '{n+=$2} END {print n+0 " in " NR " groups"}' "$rows")" ;;
    *) size="$(awk -F'|' 'NR==1 {n=$4} END {print n+0}' "$rows")" ;;
  esac
  printf '| %s | %s | %s | %.0f | %.0f | %.0f | %s |\n' \
    "${find:+$find + }$query" "$term" "$size" "$first" "$median" "$p95" "$peak" | tee -a "$SUMMARY"
}

# `means` at each vector size, over that size's copy. The vectors are random, so the
# figures are for speed only. A run frees DuckLake's memory, as AnalyticalIngestService.query does.
measure_means() {
  local QUERIES="$HERE/means" EPILOGUE="select ducklake.raw_query('SET memory_limit = ''16MB''');"
  local size ingest bytes vector query binding
  for size in "${VECTOR_SIZES[@]}"; do
    ingest="$(psql_admin -At -v size="$size" -f "$QUERIES/ingest.sql" 2>>"$LOG" | awk '/^Time: / {print $2}')"
    bytes="$(psql_admin -At -c "select sum(listed['data_file_size_bytes']::bigint) from ducklake.list_files('lexico_analytical', 'lexeme_embeddings') as listed")"
    echo "means $size: ingest ms $ingest, ducklake bytes $bytes" | tee -a "$OUT/facts.txt"
    vector="$(psql_admin -At -c "select array_to_json(benchmark.unit_vector($size))")"
    for query in means-closest means-filtered means-groups means-page; do
      binding="\\bind '$vector'"
      if [ "$query" = means-filtered ]; then binding+=" '$PART_OF_SPEECH'"; fi
      measure "$query" "$size" "$binding"
    done
  done
}

# The query's stems, from the stemmer that stored the translations'. Asked of Postgres
# on its own: a statement that reads DuckLake runs in DuckDB, which has no to_tsvector.
stems_of() {
  psql_admin -At -c "select translate(strip(to_tsvector('english', '$1'))::text, '''', '')"
}

# The edits `similar` allows a term, as the API's maximumFuzzyDistance counts them.
edits_of() {
  if [ "${#1}" -lt 3 ]; then echo 0; elif [ "${#1}" -lt 6 ]; then echo 1; else echo 2; fi
}

# The host and enclitic of a query, as the API's decomposeEnclitic splits them.
decompose() {
  local term="$1" suffix
  for suffix in que ve ne; do
    if [[ "$term" == *"$suffix" ]] && [ "${#term}" -gt $((${#suffix} + 1)) ]; then
      echo "${term%"$suffix"} $suffix"
      return
    fi
  done
  echo "$term"
}

main() {
  : >"$LOG"
  echo "query,term,run,ms" >"$RESULTS"
  printf '%s\n' '| Query | Term | Lexemes | First (ms) | Median (ms) | p95 (ms) | Peak (MB) |' '| --- | --- | --- | --- | --- | --- | --- |' >"$SUMMARY"
  start
  load
  facts

  cat "$SUMMARY"
  local term host enclitic stems edits host_edits matches find
  for term in "${TERMS[@]}"; do
    read -r host enclitic <<<"$(decompose "$term")"
    host="${host:-$term}"
    stems="$(stems_of "$term")"
    edits="$(edits_of "$term")"
    host_edits="$(edits_of "$host")"
    matches="\\bind '$term' '$host' '$enclitic' $edits $host_edits '$stems' '$PART_OF_SPEECH'"
    measure matches-page "$term" "$matches"
    measure matches-groups "$term" "$matches"
    measure similar-page "$term" "\\bind '$term' '$host' $edits $host_edits"
    find="\\bind '$term' '$host' '$enclitic' $edits $host_edits"
    measure matched-page "$term" "\\bind :ids :scores '$PART_OF_SPEECH'" find-matches "$find"
    measure matched-groups "$term" "\\bind :ids '$PART_OF_SPEECH'" find-matches "$find"
    measure matched-page "$term" "\\bind :ids :scores ''" find-similar "\\bind '$term' '$host' $edits $host_edits"
  done
  measure groups - "\\bind '$PART_OF_SPEECH'"
  measure_means
  echo "results: $RESULTS and $SUMMARY"
}

main "$@"
