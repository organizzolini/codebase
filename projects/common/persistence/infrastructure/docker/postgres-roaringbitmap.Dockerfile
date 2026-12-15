# The Postgres 18 image with pg_roaringbitmap, for the local compose service and the test containers.
# BASE_IMAGE lets the test harness build on each of POSTGRES_CONTAINER_IMAGES in turn; this default is its first entry.
ARG BASE_IMAGE=pgvector/pgvector:0.8.7-pg18
FROM ${BASE_IMAGE}

# The 1.3.0 build for this base's Debian bookworm archive (pgdg12): no pgdg13 build exists.
RUN apt-get update \
 && apt-get install --yes --no-install-recommends postgresql-18-roaringbitmap=1.3.0-1.pgdg12+1 \
 && rm -rf /var/lib/apt/lists/*
