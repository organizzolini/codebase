# The pg_roaringbitmap extension image for CloudNativePG image volumes, on its trixie base.
# The layout is the one CloudNativePG mounts: /lib holds the shared library, /share/extension the control and SQL files.
ARG BASE_IMAGE=ghcr.io/cloudnative-pg/postgresql:18.4-standard-trixie

FROM ${BASE_IMAGE} AS builder

# The base runs as the postgres user, so apt needs root.
USER 0

# The 1.3.0 build for this base's Debian trixie archive (pgdg13).
RUN apt-get update \
 && apt-get install --yes --no-install-recommends postgresql-18-roaringbitmap=1.3.0-1.pgdg13+1 \
 && rm -rf /var/lib/apt/lists/*

# Fails the build if the library needs a shared object this runtime lacks, checked against this exact base.
RUN ldd /usr/lib/postgresql/18/lib/roaringbitmap.so > /tmp/ldd.txt \
 && cat /tmp/ldd.txt \
 && ! grep --quiet 'not found' /tmp/ldd.txt

# Keeps the builder stage from ending as root, to satisfy hadolint. It does not reach the scratch image, which has no user.
USER 26

FROM scratch

LABEL org.opencontainers.image.source="https://github.com/Organizzolini/codebase"

COPY --from=builder /usr/lib/postgresql/18/lib/roaringbitmap.so /lib/
COPY --from=builder /usr/share/postgresql/18/extension/roaringbitmap.control /share/extension/
COPY --from=builder /usr/share/postgresql/18/extension/roaringbitmap--*.sql /share/extension/
