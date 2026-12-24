// 🔐 Private Constants

// 🔑 Public Constants

/** Twice pg_cron's launcher loop, so a new run has its row. */
export const CRON_LAUNCHER_SETTLE_MILLISECONDS = 2000;

/** How long `pauseCronJob` waits, by default, for a job's runs to end. */
export const CRON_PAUSE_TIMEOUT_MILLISECONDS = 30_000;

/** The analytical image `nx run persistence:postgres-image:build` builds; it is never pulled. */
export const POSTGRES_CONTAINER_IMAGE = "persistence-postgres:local";

/** Testcontainers' reaper, from Google's mirror; the version testcontainers pins. */
export const REAPER_CONTAINER_IMAGE =
  "mirror.gcr.io/testcontainers/ryuk:0.14.0";

/** Where the official image runs scripts from on its first start. */
export const POSTGRES_CONTAINER_INITIALIZATION_PATH =
  "/docker-entrypoint-initdb.d/project.sql";

/** The analytical settings, read by Compose and by this harness alike. */
export const ANALYTICAL_SETTINGS_URL = new URL(
  "../../infrastructure/helm/postgres/files/analytical.conf",
  import.meta.url,
);
