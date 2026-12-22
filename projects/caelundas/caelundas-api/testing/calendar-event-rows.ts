import {
  type CalendarEvent,
  createMomentTransformer,
} from "@codebase/caelundas-db";

import type { EventRow } from "../src/modules/events/modules/event-records/event-records.types";

const MOMENTS = createMomentTransformer();

/** The fields a test sets of an event row; instants are written as text. */
export interface CalendarEventRowFields {
  end: string;
  endLocalDay?: string;
  endLocalHour?: number;
  id: string;
  name?: string;
  note?: string;
  start: string;
  startLocalDay?: string;
  startLocalHour?: number;
  tagIds?: string[];
  timezone?: string;
}

/** The recorded calls of a fake query builder, in order. */
export interface QueryCalls {
  readonly calls: readonly [string, ...unknown[]][];
}

/** A calendar event row as the database answers, the fields a test does not set left at one day in UTC. */
export function createCalendarEventRow(
  fields: CalendarEventRowFields,
): EventRow {
  return {
    end: new Date(fields.end),
    endLocalDay: fields.endLocalDay ?? fields.end.slice(0, 10),
    endLocalHour: fields.endLocalHour ?? Number(fields.end.slice(11, 13)),
    id: fields.id,
    name: fields.name ?? fields.id,
    note: fields.note ?? "",
    start: new Date(fields.start),
    startCursor: fields.start,
    startLocalDay: fields.startLocalDay ?? fields.start.slice(0, 10),
    startLocalHour: fields.startLocalHour ?? Number(fields.start.slice(11, 13)),
    tagIds: fields.tagIds ?? null,
    timezone: fields.timezone ?? "UTC",
  };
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
    getRawMany: () => [...rows],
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
  return MOMENTS.from(new Date(instant)) as CalendarEvent["start"];
}
