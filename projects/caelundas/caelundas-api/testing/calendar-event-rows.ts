import {
  CalendarEvent,
  CalendarEventAttribute,
  createMomentTransformer,
} from "@codebase/caelundas-db";

const MOMENTS = createMomentTransformer();

/** The fields a test sets of an event row; instants are written as text. */
export interface CalendarEventRowFields {
  end: string;
  endLocalDay?: string;
  id: string;
  name?: string;
  note?: string;
  start: string;
  startLocalDay?: string;
  startLocalHour?: null | number;
  timezone?: string;
}

/** A link of an event to an attribute. */
export function createCalendarEventAttributeRow(
  calendarEventId: string,
  attributeId: string,
): CalendarEventAttribute {
  return Object.assign(new CalendarEventAttribute(), {
    attributeId,
    calendarEventId,
  });
}

/** A calendar event row, the fields a test does not set left at one day in UTC. */
export function createCalendarEventRow(
  fields: CalendarEventRowFields,
): CalendarEvent {
  const row = new CalendarEvent();

  row.id = fields.id;
  row.name = fields.name ?? fields.id;
  row.note = fields.note ?? "";
  row.timezone = fields.timezone ?? "UTC";
  row.startLocalDay = fields.startLocalDay ?? dayOf(fields.start);
  row.endLocalDay = fields.endLocalDay ?? dayOf(fields.end);
  row.startLocalHour =
    fields.startLocalHour === undefined
      ? Number(fields.start.slice(11, 13))
      : fields.startLocalHour;
  row.start = toMoment(fields.start);
  row.end = toMoment(fields.end);

  return row;
}

/** An instant written as text, as the entities carry it. */
export function toMoment(instant: string): CalendarEvent["start"] {
  if (instant === "-infinity") {
    return Number.NEGATIVE_INFINITY;
  }

  if (instant === "infinity") {
    return Number.POSITIVE_INFINITY;
  }

  return MOMENTS.from(new Date(instant)) as CalendarEvent["start"];
}

/** The local day an instant text names, or the infinity an open edge is. */
function dayOf(text: string): string {
  return text.startsWith("-") || text === "infinity" ? text : text.slice(0, 10);
}
