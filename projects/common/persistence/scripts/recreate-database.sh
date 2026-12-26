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

# Compose keeps a running container when only the init script or the settings
# file changed, so always recreate it. The volume stays.
docker compose up --detach --force-recreate --wait postgres
docker compose exec -T \
  -e POSTGRES_PROJECTS="${project}" \
  -e POSTGRES_RECREATE=true \
  postgres /docker-entrypoint-initdb.d/databases.sh

echo "Recreated ${project}_development, empty. Run nx run ${project}-db:migration:run or :seed to create its tables."
