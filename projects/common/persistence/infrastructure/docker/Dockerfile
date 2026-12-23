# syntax=docker/dockerfile:1
# The Postgres extensions: pg_duckdb, pg_ducklake, pg_cron, pg_roaringbitmap and
# this repository's own cron_scheduler (SQL only, in cron-scheduler/),
# built for the cluster's Postgres minor on Debian trixie. Platform-neutral: build for
# the host, or for linux/amd64, the cluster's architecture.

# Targets: `extension`, FROM scratch with `lib/` and `share/` at the root, the
# layout a CloudNativePG image volume mounts (those extensions only); and
# `local`, the official postgres image plus those and pgvector, for
# docker-compose and Testcontainers.

# Every step that downloads mounts and sources trust-ca-bundle.sh, for a build
# behind a gateway that re-signs TLS: pass `--secret id=ca-bundle,src=<file>`.

# Keep POSTGRES_TAG equal to the postgres chart's `cluster.imageName`
# (ghcr.io/cloudnative-pg/postgresql:<minor>-standard-trixie).

# One pg_ducklake commit supplies pg_ducklake and pg_duckdb: pg_duckdb 1.2 lives
# in the same repository and builds from the same DuckDB submodule. pg_ducklake
# does not load pg_duckdb, but each statically links its own DuckDB, so they
# build separately and coexist.

# Preload list, in the order upstream's benchmarks use:
#   shared_preload_libraries = 'pg_duckdb,pg_ducklake,pg_cron'
# pg_ducklake registers a background worker, so it must be preloaded. pg_cron
# wants `cron.database_name` set to the database that holds its jobs.
# pg_roaringbitmap needs no preload.

ARG POSTGRES_TAG=18.4-trixie

# pg_ducklake v1.1.0, with the DuckDB (v2.0.1) and DuckLake submodules it pins.
ARG PG_DUCKLAKE_COMMIT=deb1f2f3b96e28939d9ab2d87a351da1373fe567
# pg_cron v1.6.8.
ARG PG_CRON_COMMIT=5cedfa472ccc83567aa23ec645925ed8489a7797
# pg_roaringbitmap v1.3.0.
ARG PG_ROARINGBITMAP_COMMIT=9183dc7eb8a15c06541f10ec8a9039c94b282167
# pgvector v0.8.7, the version compose and Testcontainers used before this image.
ARG PGVECTOR_COMMIT=f37c13f68b57d2c3472b2214fbcff699d6d34876
# curl 8.24.0, linked statically into pg_duckdb (see below).
ARG CURL_COMMIT=e84766b621302deca6061aa5687a24e73bfaabbe
# Parallel compile jobs. Each DuckDB job can take over 1 GB, so the default of 6
# fits an 8 GB Docker VM; a core-count default killed it on a 18-core Mac.
ARG BUILD_JOBS=6

FROM postgres:${POSTGRES_TAG} AS builder
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
ARG PG_DUCKLAKE_COMMIT
ARG PG_CRON_COMMIT
ARG PGVECTOR_COMMIT
ARG CURL_COMMIT
ARG BUILD_JOBS
ENV CMAKE_BUILD_PARALLEL_LEVEL=${BUILD_JOBS}

# The server headers must match the running minor exactly: newer ones compile
# calls to functions an older server lacks (18.7 headers against 18.4 failed
# with `undefined symbol: heap_datum_check`). PGDG drops superseded minors from
# its live repository, so read them from its archive.
# Every package is pinned to its trixie version. ninja-build's binNMU suffix
# differs by architecture, so its pin is chosen by the build's architecture.
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && apt-get update -qq && apt-get install -y --no-install-recommends "ca-certificates=20250419+deb13u1" && \
    echo "deb [signed-by=/usr/local/share/keyrings/postgres.gpg.asc] https://apt-archive.postgresql.org/pub/repos/apt trixie-pgdg-archive main" \
      > /etc/apt/sources.list.d/pgdg.list && \
    apt-get update -qq && \
    ninja_version=$([ "$(dpkg --print-architecture)" = arm64 ] && echo 1.12.1-1+b1 || echo 1.12.1-1) && \
    apt-get install -y --no-install-recommends \
      "bison=2:3.8.2+dfsg-1+b2" "build-essential=12.12" "clang=1:19.0-63" "cmake=3.31.6-2" \
      "curl=8.14.1-2+deb13u7" "flex=2.6.4-8.2+b4" "git=1:2.47.3-0+deb13u1" \
      "libcurl4-openssl-dev=8.14.1-2+deb13u7" "libglib2.0-dev=2.84.4-3~deb13u5" \
      "libicu-dev=76.1-4" "liblz4-dev=1.10.0-4" "libreadline-dev=8.2-6" \
      "libssl-dev=3.5.10-1~deb13u1" "libxml2-dev=2.12.7+dfsg+really2.9.14-2.1+deb13u3" \
      "libxslt1-dev=1.1.35-1.2+deb13u3" "ninja-build=${ninja_version}" \
      "libpq-dev=${PG_VERSION}" "pkg-config=1.8.1-4" "postgresql-server-dev-${PG_MAJOR}=${PG_VERSION}" \
      "unzip=6.0-29+deb13u1" "xsltproc=1.1.35-1.2+deb13u3" "zip=3.0-15+deb13u1" \
      "zlib1g-dev=1:1.3.dfsg+really1.3.1-1+deb13u1" && \
    rm -rf /var/lib/apt/lists/*

# vcpkg supplies CRoaring and libpq 18 (declared in pg_ducklake/vcpkg.json),
# pinned to the commit upstream's CI uses. It downloads its own cmake, as the
# trixie one is too old for its ports; the system ninja serves arm64, which
# vcpkg has no ninja download for.
ENV VCPKG_TOOLCHAIN_PATH=/vcpkg/scripts/buildsystems/vcpkg.cmake \
    DUCKDB_CC=clang \
    DUCKDB_CXX=clang++
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && git clone --quiet https://github.com/microsoft/vcpkg.git /vcpkg && \
    git -C /vcpkg checkout --quiet 9e593bb18ea69cc5095e012465dcd675a822ed0d && \
    /vcpkg/bootstrap-vcpkg.sh -disableMetrics

# fetch_commit <repository> <commit> <directory>: a shallow checkout of one commit.
RUN printf '%s\n' \
      "#!/bin/sh" \
      "set -eu" \
      "git init --quiet \"\$3\" && git -C \"\$3\" remote add origin \"\$1\"" \
      "git -C \"\$3\" fetch --quiet --depth 1 origin \"\$2\" && git -C \"\$3\" checkout --quiet FETCH_HEAD" \
      > /usr/local/bin/fetch_commit && chmod +x /usr/local/bin/fetch_commit

WORKDIR /build
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && fetch_commit https://github.com/relytcloud/pg_ducklake "${PG_DUCKLAKE_COMMIT}" pg_ducklake && \
    git -C pg_ducklake submodule update --quiet --init --recursive --depth 1

# pg_duckdb links libcurl, which the CloudNativePG image lacks (an image volume
# adds no system libraries), so build it static with only OpenSSL and zlib,
# which that image has. pg_ducklake needs no curl.
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && fetch_commit https://github.com/curl/curl "${CURL_COMMIT}" curl && \
    cmake -S curl -B curl/build -G Ninja -DCMAKE_BUILD_TYPE=Release \
      -DCMAKE_INSTALL_PREFIX=/opt/curl -DCMAKE_INSTALL_LIBDIR=lib \
      -DBUILD_SHARED_LIBS=OFF -DBUILD_STATIC_LIBS=ON -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
      -DBUILD_CURL_EXE=OFF -DBUILD_TESTING=OFF -DENABLE_CURL_MANUAL=OFF \
      -DCURL_USE_OPENSSL=ON -DCURL_USE_LIBPSL=OFF -DCURL_USE_LIBSSH2=OFF -DCURL_USE_LIBSSH=OFF \
      -DCURL_USE_GSSAPI=OFF -DUSE_NGHTTP2=OFF -DUSE_LIBIDN2=OFF -DUSE_LIBRTMP=OFF \
      -DCURL_BROTLI=OFF -DCURL_ZSTD=OFF -DCURL_DISABLE_LDAP=ON -DCURL_DISABLE_LDAPS=ON && \
    cmake --build curl/build -j"${BUILD_JOBS}" && cmake --install curl/build

# DuckDB compiles inside each extension build, so these two layers are the cost.
# PG_DUCKDB_LINK_FLAGS repeats the Makefile's own, with static curl for -lcurl.
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && VCPKG_TARGET_TRIPLET="$(uname -m | sed 's/x86_64/x64/;s/aarch64/arm64/')-linux" \
    make -C pg_ducklake/pg_duckdb -j"${BUILD_JOBS}" \
      PG_DUCKDB_LINK_FLAGS="\$(FULL_DUCKDB_LIB) /opt/curl/lib/libcurl.a -lssl -lcrypto -lz -lstdc++ -llz4 -Wl,--exclude-libs,ALL -Wl,-Bsymbolic" && \
    make -C pg_ducklake/pg_duckdb install DESTDIR=/out
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && VCPKG_TARGET_TRIPLET="$(uname -m | sed 's/x86_64/x64/;s/aarch64/arm64/')-linux" \
    make -C pg_ducklake -j"${BUILD_JOBS}" && \
    make -C pg_ducklake install DESTDIR=/out

RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && fetch_commit https://github.com/citusdata/pg_cron "${PG_CRON_COMMIT}" pg_cron && \
    make -C pg_cron -j"${BUILD_JOBS}" && make -C pg_cron install DESTDIR=/out

# Declared here, not above, so changing it keeps the DuckDB layers cached.
ARG PG_ROARINGBITMAP_COMMIT
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && fetch_commit https://github.com/ChenHuajun/pg_roaringbitmap "${PG_ROARINGBITMAP_COMMIT}" pg_roaringbitmap && \
    make -C pg_roaringbitmap -j"${BUILD_JOBS}" && make -C pg_roaringbitmap install DESTDIR=/out

# OPTFLAGS is emptied: pgvector defaults to -march=native, which dies with an
# illegal instruction on any CPU other than the builder's.
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && fetch_commit https://github.com/pgvector/pgvector "${PGVECTOR_COMMIT}" pgvector && \
    make -C pgvector OPTFLAGS="" -j"${BUILD_JOBS}" && make -C pgvector OPTFLAGS="" install DESTDIR=/vector

COPY cron-scheduler/ /out/usr/share/postgresql/${PG_MAJOR}/extension/

# The CloudNativePG image-volume layout: lib/ and share/ at the image root.
RUN mkdir -p /extension && \
    cp -a "/out/usr/lib/postgresql/${PG_MAJOR}/lib" /extension/lib && \
    cp -a "/out/usr/share/postgresql/${PG_MAJOR}" /extension/share && \
    rm -rf /extension/lib/bitcode

FROM scratch AS extension
COPY --from=builder /extension/ /

FROM postgres:${POSTGRES_TAG} AS local
# libcurl and liblz4 are linked dynamically by pg_duckdb and pg_ducklake.
RUN --mount=type=secret,id=ca-bundle,mode=0444 \
    --mount=type=bind,source=trust-ca-bundle.sh,target=/tmp/trust-ca-bundle.sh \
    . /tmp/trust-ca-bundle.sh && apt-get update -qq && \
    apt-get install -y --no-install-recommends "ca-certificates=20250419+deb13u1" "libcurl4t64=8.14.1-2+deb13u7" "liblz4-1=1.10.0-4" && \
    rm -rf /var/lib/apt/lists/*
COPY --from=builder /out/ /
COPY --from=builder /vector/ /
