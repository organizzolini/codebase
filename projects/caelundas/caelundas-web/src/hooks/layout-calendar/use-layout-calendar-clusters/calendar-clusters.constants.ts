// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The least span a cluster of instants is drawn with.
 */
export const CLUSTER_MINIMUM_MILLISECONDS = 30 * 60_000;

export const MINUTE_MILLISECONDS = 60_000;

/**
 * The group of an event no group is known for.
 */
export const NO_GROUP = { id: "/0:none", key: null, label: "Other" } as const;
