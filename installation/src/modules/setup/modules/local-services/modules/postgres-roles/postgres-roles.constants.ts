// 🔐 Private Constants

// 🔑 Public Constants

/** The compose file's name for the Postgres container. */
export const POSTGRES_CONTAINER = "postgres";

/** Attempts to reach Postgres, a second apart, through its first setup. */
export const POSTGRES_READINESS_ATTEMPTS = 120;

/** Milliseconds a command inside the container may take. */
export const QUERY_TIMEOUT = 10_000;
