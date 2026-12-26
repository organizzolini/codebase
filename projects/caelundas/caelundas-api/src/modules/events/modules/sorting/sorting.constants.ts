// 🔐 Private Constants

// 🔑 Public Constants

/** Fields a sort reads before attributes; `group` is groups' own order. */
export const RESERVED_SORT_FIELDS = [
  "group",
  "count",
  "duration",
  "end",
  "name",
  "start",
] as const;

/** The kinds that order events, as against only groups. */
export const EVENT_SORT_KINDS: ReadonlySet<string> = new Set([
  "attribute",
  "duration",
  "end",
  "name",
  "start",
]);

/** Where an event or group with no attribute beneath the sort's attribute falls: last. */
export const NO_PLACE = Number.MAX_SAFE_INTEGER;
