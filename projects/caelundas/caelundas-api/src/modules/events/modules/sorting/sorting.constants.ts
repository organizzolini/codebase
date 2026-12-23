// 🔐 Private Constants

// 🔑 Public Constants

/** Fields a sort reads before tags; `group` is groups' own order. */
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
  "duration",
  "end",
  "name",
  "start",
  "tag",
]);

/** Where an event or group with no tag beneath the sort's tag falls: last. */
export const NO_PLACE = Number.MAX_SAFE_INTEGER;
