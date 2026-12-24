#!/bin/bash
#
# Builds, tests and pushes the Postgres image the integration tests pull, for
# CI's image job. Tags carry the Docker folder's Git tree, so runs with
# different images never overwrite each other's.
#
# Usage: nx run persistence:postgres-image:publish

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../infrastructure/docker"

repository=ghcr.io/organizzolini/persistence
image=persistence-postgres:local
tree="$(git rev-parse HEAD:./)"

cache_from=(
  --cache-from "type=registry,ref=${repository}:buildcache-${tree}"
  --cache-from "type=registry,ref=${repository}:buildcache"
)
cache_to=(--cache-to "type=registry,ref=${repository}:buildcache-${tree},mode=max")

# Only a push to main refreshes the cache every branch falls back to.
if [[ "${GITHUB_EVENT_NAME:-}" == push ]]; then
  cache_to+=(--cache-to "type=registry,ref=${repository}:buildcache,mode=max")
fi

docker buildx build "${cache_from[@]}" "${cache_to[@]}" \
  --target local --provenance=false --load --tag "${image}" .
docker buildx build "${cache_from[@]}" --target extension .

./test-postgres-image.sh "${image}"

docker tag "${image}" "${repository}:postgres-${tree}"
docker push "${repository}:postgres-${tree}"
