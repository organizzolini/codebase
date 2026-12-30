import type { CalendarEventRecord } from "../../src/components/calendar-frame/events-api.types";

/**
 * An event record of no attributes, an instant unless the change gives its end.
 */
export function createEventRecord(
  change: Partial<CalendarEventRecord> = {},
): CalendarEventRecord {
  const start = change.start ?? new Date("2026-03-04T10:00:00.000Z");

  return {
    attributes: [],
    color: null,
    durationMinutes: 0,
    end: start,
    id: "event",
    name: "Event",
    note: "",
    start,
    timezone: "UTC",
    ...change,
  };
}

/**
 * An event record from its id, its span and its event types, for the views' tests.
 */
export function createRecord(
  id: string,
  start: string,
  end: string = start,
  types: readonly string[] = ["Aspect"],
): CalendarEventRecord {
  const from = new Date(start);
  const to = new Date(end);

  return createEventRecord({
    attributes: types.map((name) => {
      const slug = name.toLowerCase().replaceAll(" ", "-");

      return {
        depth: 1,
        id: `event-type-${slug}`,
        name,
        names: ["Event Type", name],
        path: `event-type_${slug}`,
      };
    }),
    durationMinutes: Math.round((to.getTime() - from.getTime()) / 60_000),
    end: to,
    id,
    name: id,
    note: id,
    start: from,
  });
}
