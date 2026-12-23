#!/bin/sh
# Starts the local image with the preload list the extensions need and checks
# that each extension can be created. Run it after building the image:
#   nx run persistence:postgres-image:test
set -eu

image="${1:-persistence-postgres:local}"
name="persistence-postgres-image-test-$$"
trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT

docker run -d --name "$name" -e POSTGRES_PASSWORD=test "$image" \
  -c shared_preload_libraries=pg_duckdb,pg_ducklake,pg_cron >/dev/null

ready=0
for _ in $(seq 1 60); do
    if docker exec "$name" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then
    ready=1
    break
  fi
  sleep 1
done
if [ "$ready" != 1 ]; then
  docker logs "$name" >&2
  echo "postgres did not become ready" >&2
  exit 1
fi

# The build's `ca-bundle` secret must leave no file or setting in the image.
if docker exec "$name" test -e /run/secrets/ca-bundle ||
  docker exec "$name" env |
  grep -E '^(APT_CONFIG|CURL_CA_BUNDLE|GIT_SSL_CAINFO|SSL_CERT_FILE)='; then
  echo "the image holds the build's certificate or a setting that trusts it" >&2
  exit 1
fi

docker exec "$name" psql -h 127.0.0.1 -U postgres -v ON_ERROR_STOP=1 -c "show shared_preload_libraries" \
  -c "create extension pg_duckdb" \
  -c "create extension pg_ducklake" \
  -c "create extension pg_cron" \
  -c "create extension cron_scheduler" \
  -c "create extension vector" \
  -c "create extension roaringbitmap" \
  -c "create table lake_check (id int, name text) using ducklake" \
  -c "insert into lake_check values (1, 'a'), (2, 'b')" \
  -c "select count(*) as rows from lake_check" \
  -c "select * from duckdb.query('select 42 as answer')" \
  -c "select rb_and_cardinality(rb_build('{1,2,3}'), rb_build('{2,3,4}')) as shared" \
  -c "select extname, extversion from pg_extension order by extname"
