// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The read of an open group's events.
 */
export const EVENTS_READ = { kind: "events" } as const;

/**
 * Most open groups' events read at once; the rest wait.
 */
export const MAXIMUM_EVENT_READS = 6;
