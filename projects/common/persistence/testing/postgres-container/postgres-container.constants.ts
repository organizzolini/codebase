// 🔐 Private Constants

// 🔑 Public Constants

/** Docker Hub, then Google's mirror on rate limits; Postgres 18 with pgvector. */
export const POSTGRES_CONTAINER_IMAGES = [
  "pgvector/pgvector:0.8.7-pg18",
  "mirror.gcr.io/pgvector/pgvector:0.8.7-pg18",
] as const;

/** Testcontainers' reaper, from Google's mirror; the version testcontainers pins. */
export const REAPER_CONTAINER_IMAGE =
  "mirror.gcr.io/testcontainers/ryuk:0.14.0";

/** Where the official image runs scripts from on its first start. */
export const POSTGRES_CONTAINER_INITIALIZATION_PATH =
  "/docker-entrypoint-initdb.d/project.sql";
