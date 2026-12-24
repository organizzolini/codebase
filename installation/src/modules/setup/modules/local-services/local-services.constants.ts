// 🔐 Private Constants

// 🔑 Public Constants

/** Attempts to reach the Docker daemon, a second apart. */
export const DOCKER_DAEMON_READINESS_ATTEMPTS = 30;

/** Where the started Docker daemon writes its output, under home. */
export const DOCKER_DAEMON_LOG_PATH = ".local/state/dockerd.log";

/** The Nx target that starts the local Postgres container. */
export const POSTGRES_UP_TARGET = "persistence:postgres:up";

/** Milliseconds `docker info` may take. */
export const DOCKER_INFO_TIMEOUT = 10_000;

/** Milliseconds starting the Postgres container may take. */
export const POSTGRES_UP_TIMEOUT = 300_000;
