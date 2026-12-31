# syntax=docker/dockerfile:1

# The image of a command line, run as a Kubernetes Job: a Node application built with rolldown, on a distroless base, started with `node main.js`.
# The base image tags are literal so Dependabot reads them. The command line's own `infrastructure/docker-compose.yml` builds it from the workspace root, passing the build arguments below.

# The install every image shares, so a release that builds them all installs once: BuildKit runs identical stages of concurrent builds a single time.
# Keep this stage the same, word for word, in the api, cli and web Dockerfiles, with no argument of one image in it.
# The full (not slim) Node image carries the toolchain a native addon compiles with (g++, make, python3), and this stage never ships.
FROM node:26.15.0-trixie AS install
WORKDIR /workspace
COPY . .
# An optional CA bundle (the `ca-bundle` secret, empty when unset) lets the install trust a TLS-inspecting proxy; it is never baked in.
# The pnpm release is the one the root package.json `packageManager` names.
RUN --mount=type=secret,id=ca-bundle,required=false \
    if [ -s /run/secrets/ca-bundle ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca-bundle; fi; \
    pnpm_version=$(sed -n 's/.*"packageManager": *"pnpm@\([^"+]*\).*/\1/p' package.json) && \
    npm install --global "pnpm@${pnpm_version:?package.json has no pnpm packageManager}" && \
    pnpm install --frozen-lockfile --ignore-scripts

# Builds the command line with rolldown and gathers what the image ships in /out: the build output and any runtime paths.
FROM install AS build
ARG PROJECT
# Native dependencies to rebuild first, since the install skips scripts.
ARG REBUILT_PACKAGES=""
ARG DIRECTORY
ARG BUILD_COMMAND="pnpm exec rolldown --config configuration/rolldown.config.ts"
ARG OUTPUT_PATH=/workspace/dist/${PROJECT}
# The built entry file, which the image runs as main.js.
ARG ENTRY
# A step after the build that needs the network, such as fetching data the image bakes in.
ARG PREPARE_COMMAND=""
# Project paths copied beside the build output.
ARG RUNTIME_PATHS=""
RUN if [ -n "$REBUILT_PACKAGES" ]; then pnpm rebuild $REBUILT_PACKAGES; fi
WORKDIR /workspace/${DIRECTORY}
RUN sh -c "${BUILD_COMMAND}"
RUN --mount=type=secret,id=ca-bundle,required=false \
    if [ -s /run/secrets/ca-bundle ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca-bundle; fi; \
    if [ -n "$PREPARE_COMMAND" ]; then sh -c "$PREPARE_COMMAND"; fi
RUN mkdir /out && \
    cp -a "${OUTPUT_PATH}/." /out/ && \
    mv "/out/${ENTRY}" /out/main.js && \
    for path in ${RUNTIME_PATHS}; do cp -a "$path" /out/; done

# What the Node runtime keeps from Debian: `tini`. The `app` directory is owned by the runtime user, and `node` is reachable on PATH,
# as the entrypoint and a Kubernetes `command` name it.
# The tini version is Debian trixie's; Dependabot does not track it, so a base image bump that moves trixie past it needs the new version here.
FROM node:26.15.0-trixie-slim AS runtime-tools
RUN apt-get update && \
    apt-get install --yes --no-install-recommends tini=0.19.0-3+b8 && \
    rm -rf /var/lib/apt/lists/* && \
    mkdir -p /tools/app /tools/usr/bin /tools/usr/local/bin && \
    chown 10001:10001 /tools/app && \
    cp /usr/bin/tini /tools/usr/bin/tini && \
    ln -s /nodejs/bin/node /tools/usr/local/bin/node

# The Postgres client programs `postgresql-sync` copies a database with, and the libraries distroless lacks. They must be no older than the
# server, whose version the persistence project's image names.
FROM postgres:18.4-trixie AS postgres-tools
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
RUN mkdir -p /tools/usr/local/bin /tools/usr/lib/x86_64-linux-gnu && \
    for tool in pg_dump pg_restore psql; do cp "/usr/lib/postgresql/18/bin/$tool" /tools/usr/local/bin/; done && \
    ldd /tools/usr/local/bin/* | awk '$2 == "=>" { print $3 }' | sort --unique | \
    grep --extended-regexp --invert-match '/(libc|libm|libdl|libpthread|librt|libresolv)[.]so' | \
    xargs -I {} cp --dereference {} /tools/usr/lib/x86_64-linux-gnu/

# A Node application: the build output and its production node_modules, no dev dependencies, on a distroless base
# (glibc and Node only: no shell, so nothing runs at start but `node main.js`).
FROM gcr.io/distroless/nodejs26-debian13:nonroot AS runtime
ARG RUNTIME_NODE_OPTIONS=""
ENV NODE_ENV=production \
    NODE_OPTIONS=${RUNTIME_NODE_OPTIONS}
# tini is PID 1, so signals reach Node and orphaned children are reaped.
COPY --from=runtime-tools /tools/ /
COPY --from=postgres-tools /tools/ /
WORKDIR /app
COPY --from=build /out ./
USER 10001:10001
# The application, and Lightship's probes.
EXPOSE 8080 9000
# Kubernetes ignores HEALTHCHECK and probes the application itself, so the image declares none.
HEALTHCHECK NONE
ENTRYPOINT ["tini", "--", "node"]
CMD ["main.js"]
