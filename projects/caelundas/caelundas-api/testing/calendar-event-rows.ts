import {
  CalendarEvent,
  CalendarEventTag,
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

/** The recorded calls of a fake query builder, in order. */
export interface QueryCalls {
  readonly calls: readonly [string, ...unknown[]][];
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

/** A link of an event to a tag. */
export function createCalendarEventTagRow(
  calendarEventId: string,
  tagId: string,
): CalendarEventTag {
  return Object.assign(new CalendarEventTag(), { calendarEventId, tagId });
}

/** A chainable query builder that answers with the rows it was given, and the raw rows in turn. */
export function createFakeQueryBuilder(
  rows: readonly unknown[],
  raw: readonly unknown[] = [],
): QueryCalls & Record<string, unknown> {
  const calls: [string, ...unknown[]][] = [];
  const queue = [...raw];
  const builder: QueryCalls & Record<string, unknown> = {
    calls,
    getMany: () => [...rows],
    getRawOne: () => queue.shift(),
  };

  for (const method of [
    "addOrderBy",
    "addSelect",
    "andWhere",
    "groupBy",
    "innerJoin",
    "limit",
    "orderBy",
    "select",
  ]) {
    builder[method] = (...parameters: unknown[]) => {
      calls.push([method, ...parameters]);

      return builder;
    };
  }

  return builder;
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
