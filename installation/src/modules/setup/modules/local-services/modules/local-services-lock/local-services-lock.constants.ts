// 🔐 Private Constants

// 🔑 Public Constants

/** The log the session hook's run writes, under home. */
export const LOCAL_SERVICES_LOG_PATH = ".local/state/local-services.log";

/** The lock's folder, under home. */
export const LOCK_PATH = ".local/state/local-services.lock";

/** Seconds a waiter waits: more than a run's time limits add to. */
export const LOCK_WAIT_ATTEMPTS = 10_800;

/** Milliseconds `ps` may take. */
export const PROCESS_QUERY_TIMEOUT = 10_000;
