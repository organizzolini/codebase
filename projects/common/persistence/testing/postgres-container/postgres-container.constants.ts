// 🔐 Private Constants

// 🔑 Public Constants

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
