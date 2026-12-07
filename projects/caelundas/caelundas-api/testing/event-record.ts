import { CalendarEventEntity } from "../src/modules/events/events.entities";

import type { EventRecord } from "../src/modules/events/events.types";

/** An event record, the fields a test does not set left at one midnight instant. */
export function createEventRecord(
  fields: Partial<EventRecord> & Pick<EventRecord, "id">,
): EventRecord {
  return Object.assign(new CalendarEventEntity(), {
    allTagIds: new Set<string>(),
    directTagIds: [],
    durationMinutes: 0,
    end: new Date("2026-03-01T00:00:00.000Z"),
    endLocalDay: "2026-03-01",
    endLocalHour: 0,
    groups: [],
    name: fields.id,
    note: "",
    start: new Date("2026-03-01T00:00:00.000Z"),
    startLocalDay: "2026-03-01",
    startLocalHour: 0,
    tags: [],
    temporality: "Instant" as const,
    timezone: "UTC",
    ...fields,
  });
}
