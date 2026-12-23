import type { EventRecord } from "../src/modules/events/events.types";

/** The fields of an event open at both edges. */
export const OPEN_EDGES = {
  durationMinutes: Number.POSITIVE_INFINITY,
  end: Number.POSITIVE_INFINITY,
  endLocalDay: "infinity",
  endLocalHour: Number.NaN,
  start: Number.NEGATIVE_INFINITY,
  startLocalDay: "-infinity",
  startLocalHour: Number.NaN,
} satisfies Partial<EventRecord>;

/** An event record, the fields a test does not set left at one midnight instant. */
export function createEventRecord(
  fields: Partial<EventRecord> & Pick<EventRecord, "id">,
): EventRecord {
  return {
    allTagIds: new Set<string>(),
    directTagIds: [],
    durationMinutes: 0,
    end: Date.parse("2026-03-01T00:00:00.000Z"),
    endLocalDay: "2026-03-01",
    endLocalHour: 0,
    groups: [],
    name: fields.id,
    note: "",
    start: Date.parse("2026-03-01T00:00:00.000Z"),
    startLocalDay: "2026-03-01",
    startLocalHour: 0,
    tags: [],
    timezone: "UTC",
    ...fields,
  };
}
