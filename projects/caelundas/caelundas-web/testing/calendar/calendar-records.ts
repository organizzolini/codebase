import type { CalendarEventRecord } from "../../src/components/calendar-frame/events-api.types";

/**
 * An event record from its id, its span and the tag roots it falls under, for the views' tests.
 */
export function createRecord(
  id: string,
  start: string,
  end: string = start,
  roots: readonly string[] = ["Aspect"],
): CalendarEventRecord {
  const from = new Date(start);
  const to = new Date(end);

  return {
    color: null,
    durationMinutes: Math.round((to.getTime() - from.getTime()) / 60_000),
    end: to,
    id,
    name: id,
    note: id,
    start: from,
    tags: roots.map((root) => ({
      depth: 0,
      id: `id-${root}`,
      name: root,
      names: [root],
      path: root.toLowerCase(),
    })),
    timezone: "UTC",
  };
}
