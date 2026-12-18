import type { CalendarEventRecord } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Cached aspect event lists keyed by UTC calendar day (`YYYY-MM-DD`). */
export const DAY_ASPECT_EVENTS_CACHE = new Map<string, CalendarEventRecord[]>();

/** Deduplicated in-flight day aspect queries keyed by UTC day. */
export const IN_FLIGHT_DAY_READS = new Map<
  string,
  Promise<CalendarEventRecord[]>
>();
