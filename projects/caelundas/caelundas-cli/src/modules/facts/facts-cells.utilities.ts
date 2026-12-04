import {
  CalendarEvent,
  CalendarEventTag,
  TagTree,
} from "@codebase/caelundas-db";

import type { FactsCell, FactsCellRow } from "./facts.types";
import type { EntityManager, ObjectLiteral, SelectQueryBuilder } from "typeorm";

// 🌎 Utilities

/**
 * Every local day with an event, and every tag with one that day, as the
 * measurements of its events. A tag counts the events of the tags beneath it,
 * each event once.
 */
export async function readFactsCells(
  manager: EntityManager,
): Promise<FactsCell[]> {
  const days = await measured(
    manager
      .getRepository(CalendarEvent)
      .createQueryBuilder("event")
      .select(`"event"."start_local_day"::text`, "day")
      .groupBy(`"event"."start_local_day"`),
    "event",
  ).getRawMany<FactsCellRow>();

  const tags = await measured(
    manager
      .createQueryBuilder()
      .select(`"carried"."day"`, "day")
      .addSelect(`"carried"."tag_id"`, "tagId")
      .from(
        (builder: SelectQueryBuilder<ObjectLiteral>) =>
          builder
            .select(`"event"."id"`, "id")
            .addSelect(`"event"."start_local_day"::text`, "day")
            .addSelect(`"event"."start"`, "start")
            .addSelect(`"event"."end"`, "end")
            .addSelect("closure.ancestorId", "tag_id")
            .distinct(true)
            .from(CalendarEvent, "event")
            .innerJoin(
              CalendarEventTag,
              "link",
              "link.calendarEventId = event.id",
            )
            .innerJoin(TagTree, "closure", "closure.descendantId = link.tagId"),
        "carried",
      )
      .groupBy(`"carried"."day"`)
      .addGroupBy(`"carried"."tag_id"`),
    "carried",
  ).getRawMany<FactsCellRow>();

  return [...days, ...tags].map((row) => cellOf(row));
}

/** The cell a grouped row describes, leaving out a measure that is zero. */
function cellOf(row: FactsCellRow): FactsCell {
  const measurements = new Map<string, number>([
    ["events", Number(row.events)],
    ["first-start", row.firstStart],
    ["last-start", row.lastStart],
  ]);
  for (const [slug, value] of [
    ["perfective-events", Number(row.perfective)],
    ["progressive-events", Number(row.progressive)],
    ["duration", Number(row.minutes ?? 0)],
  ] as const) {
    if (value > 0) measurements.set(slug, value);
  }
  return { day: row.day, measurements, tagId: row.tagId ?? null };
}

/** `builder` with the measurements of the events of `source`, each a column. */
function measured<Row extends ObjectLiteral>(
  builder: SelectQueryBuilder<Row>,
  source: string,
): SelectQueryBuilder<Row> {
  const start = `"${source}"."start"`;
  const end = `"${source}"."end"`;
  return builder
    .addSelect("count(*)", "events")
    .addSelect(`count(*) filter (where ${start} = ${end})`, "perfective")
    .addSelect(`count(*) filter (where ${start} < ${end})`, "progressive")
    .addSelect(
      `sum(floor(extract(epoch from ${end} - ${start}) / 60)::integer)`,
      "minutes",
    )
    .addSelect(
      `(extract(epoch from min(${start})) * 1000)::float8`,
      "firstStart",
    )
    .addSelect(
      `(extract(epoch from max(${start})) * 1000)::float8`,
      "lastStart",
    );
}
