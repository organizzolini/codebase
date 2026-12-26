#!/bin/bash
#
# Drops and creates one project's local database, empty, with its role, schema,
# extensions, and grants. Every other project's data stays.
#
# Usage: nx run <project>-db:recreate

set -euo pipefail

project="${1:?usage: recreate-database.sh <project>-db}"
project="${project%-db}"

cd "$(dirname "${BASH_SOURCE[0]}")/../infrastructure/docker"

docker compose up --detach --wait postgres
# The settings file is mounted from the checkout that created the container, so
# one whose checkout is gone runs without it. Recreating keeps the volume.
preloaded=$(docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "SHOW shared_preload_libraries"')
if [[ "${preloaded}" != *pg_ducklake* ]]; then
  docker compose up --detach --force-recreate --wait postgres
fi
docker compose exec -T \
  -e POSTGRES_PROJECTS="${project}" \
  -e POSTGRES_RECREATE=true \
  postgres /docker-entrypoint-initdb.d/databases.sh

echo "Recreated ${project}_development, empty. Run nx run ${project}-db:migration:run or :seed to create its tables."
