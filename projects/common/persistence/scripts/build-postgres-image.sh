#!/bin/bash
#
# Builds both targets of the analytical Postgres image for this machine:
# `persistence:local` holds the extensions, `persistence-postgres:local` is the
# server with them.
#
# Usage: nx run persistence:postgres-image:build

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../infrastructure/docker"

# Behind a gateway that re-signs traffic, the build needs its certificate.
# The guarded expansion below is for macOS's Bash 3.2, which rejects an empty array.
secrets=()
if [[ -n "${SSL_CERT_FILE:-}" ]]; then
  secrets=(--secret "id=ca-bundle,src=${SSL_CERT_FILE}")
fi

docker build ${secrets[@]+"${secrets[@]}"} --target extension --tag persistence:local .
docker build ${secrets[@]+"${secrets[@]}"} --target local --tag persistence-postgres:local .
