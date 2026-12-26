import type { CalendarEventRecord } from "../../src/components/calendar-frame/events-api.types";

/**
 * An event record from its id, its span and its event types, for the views' tests.
 */
export function createRecord(
  id: string,
  start: string,
  end: string = start,
  types: readonly string[] = ["Simple Aspect"],
): CalendarEventRecord {
  const from = new Date(start);
  const to = new Date(end);

  return {
    attributes: types.map((name) => {
      const slug = name.toLowerCase().replaceAll(" ", "-");

      return {
        depth: 1,
        id: `event-subtype-${slug}`,
        name,
        names: ["Event Subtype", name],
        path: `event-subtype_${slug}`,
      };
    }),
    color: null,
    durationMinutes: Math.round((to.getTime() - from.getTime()) / 60_000),
    end: to,
    id,
    name: id,
    note: id,
    start: from,
    timezone: "UTC",
  };
}
