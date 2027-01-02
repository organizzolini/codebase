## Start

The API reads the Caelundas Postgres through `CaelundasDatabaseModule` from `caelundas-db`, so the database must be running. The API applies the pending migrations when it starts, before it signals ready; `nx run caelundas-db:migration:run` does the same by hand. Copy `.env.default` to `.env`; the `CAELUNDAS_POSTGRES_*` values there match the shared Compose Postgres.

```bash
nx run caelundas-api:start
```

The web app calls the API from another origin, so the API answers cross-origin requests, including the `OPTIONS` preflight of a GraphQL POST. `CAELUNDAS_API_CORS_ORIGINS` lists the allowed origins, comma separated; `.env.default` allows the web app's dev server on port 8967, and leaving it unset allows no origin.

Push notifications are off until `CAELUNDAS_API_VAPID_PRIVATE_KEY` holds a key. To try them, put one in `.env`, in quotes:

```bash
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256
```

## Test

```bash
nx run caelundas-api:vitest
```

## Image

```bash
IMAGE_TAG=local nx run caelundas-api:docker:build   # loads the image into the local Docker
nx run caelundas-api:docker:push                  # tags it with package.json version, skips a tag the registry has
```

The image is `ghcr.io/organizzolini/caelundas-api:<IMAGE_TAG>` for `linux/amd64`, built from the workspace root with the [application/api.Dockerfile](../../../infrastructure/docker/application/api.Dockerfile), through this project's own [docker-compose.yml](infrastructure/docker-compose.yml), which the shared `docker` target in `nx.json` runs. Its Helm values live beside it in [helm-values.yaml](infrastructure/helm-values.yaml), layered over the shared chart's base values. It runs as UID 10001 under `tini` as `node main.js`, serves GraphQL on port 8080 (the chart sets `CAELUNDAS_API_PORT`; locally the port comes from `.env.default`), and serves Lightship on port 9000, which answers only inside Kubernetes (`KUBERNETES_SERVICE_HOST` set). It declares no `HEALTHCHECK`: Kubernetes ignores it and probes Lightship. The API applies the pending migrations when it starts, before it signals ready, under a Postgres advisory lock. Replicas starting together therefore migrate one at a time, and a restart applies nothing. Set `IMAGE_CA_BUNDLE` to a PEM file to trust a TLS-inspecting proxy during the build. The target is never cached: a Docker build has no file outputs Nx could restore, and a push is a side effect.

Size: 339 MB (338,687,231 bytes; 68 MB compressed) on `gcr.io/distroless/nodejs26-debian13`, down from 563 MB on `node:26.13.1-trixie-slim` and 1.81 GB before the pruning. The build stage bundles the API and its workspace packages with rolldown (`nx run caelundas-api:bundle`, to `dist/<project>` at the workspace root), one file per module at its source path so the migrations stay files, and the image ships only that output, `tini` and no shell, and a `node_modules` of the production packages it imports, cut to code and licenses (no source maps, declarations, or documentation): no transpiler, TypeScript, or test tooling. See [container-images.md](../../../infrastructure/documentation/container-images.md) for where the bytes are.

## 👔 Conformetry

This project was generated from the [nestjs-graphql-application](../../../configuration/ic-suite/conformetry-templates/nestjs-graphql-application) conformetry template.
