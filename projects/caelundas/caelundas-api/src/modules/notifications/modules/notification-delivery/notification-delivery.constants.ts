// 🔐 Private Constants

// 🔑 Public Constants

/** The variable of the key pushes are signed with. */
export const PRIVATE_KEY_VARIABLE = "CAELUNDAS_API_VAPID_PRIVATE_KEY";

/** How a push is sent: kept half a day for a browser offline, and shown at once. */
export const PUSH_OPTIONS = {
  timeout: 10_000,
  TTL: 43_200,
  urgency: "high",
} as const;

/** The answers that say a browser unsubscribed. */
export const GONE_STATUSES: ReadonlySet<number> = new Set([404, 410]);

/** The answer that says to slow down. */
export const BUSY_STATUS = 429;

/** The first of the answers that say a push service is failing. */
export const FAILING_STATUS = 500;

/** Marks a push a browser may show without the site's own code. */
export const DECLARATIVE_PUSH = 8030;
