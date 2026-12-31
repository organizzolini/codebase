# syntax=docker/dockerfile:1

# The image of a web app: a static site built with Vite and served by unprivileged nginx on 8080.
# The base image tags are literal so Dependabot reads them. The app's own `infrastructure/docker-compose.yml` builds it from the workspace root, passing the build arguments below.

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

# Builds the site with Vite and gathers the output in /out.
FROM install AS build
ARG PROJECT
ARG DIRECTORY
ARG BUILD_COMMAND="pnpm exec vite build"
# `NAME=value` pairs for the build command's environment: Vite reads its VITE_ variables when it builds.
ARG BUILD_ENVIRONMENT=""
ARG OUTPUT_PATH=dist
WORKDIR /workspace/${DIRECTORY}
RUN env ${BUILD_ENVIRONMENT} sh -c "${BUILD_COMMAND}"
RUN mkdir /out && cp -a "${OUTPUT_PATH}/." /out/

# Unprivileged nginx serves the build output as UID 101, the image's own user, on 8080.
FROM nginxinc/nginx-unprivileged:1.31.7-alpine3.24 AS runtime
COPY --from=build /out /usr/share/nginx/html
COPY infrastructure/docker/nginx/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
USER 101
HEALTHCHECK CMD ["sh", "-c", "wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1"]
