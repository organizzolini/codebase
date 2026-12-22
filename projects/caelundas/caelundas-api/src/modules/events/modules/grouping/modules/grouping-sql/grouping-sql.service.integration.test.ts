import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { queryAnalytical } from "@codebase/persistence";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalyticalData,
  insertCalendarEvent,
  seedEvents,
  seedFilterTags,
  startEventsApplication,
} from "../../../../../../../testing/events-application";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterSqlService } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.service";
import { TagsService } from "../../../../../tags/tags.service";
import { EventsService } from "../../../../events.service";
import { GroupingService } from "../../grouping.service";

import { GroupingSqlService } from "./grouping-sql.service";

import type { EventsApplication } from "../../../../../../../testing/events-application";
import type { DateRange } from "../../../../../filtering/filtering.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { EventGroupLevelInput } from "../../grouping.types";

describe(GroupingSqlService, { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let index: TagIndex;
  let keys: Record<"aries" | "harmonic" | "planet" | "sign", string>;

  beforeAll(async () => {
    application = await startEventsApplication();
    const { database } = application;
    await seedEvents(database);
    const tags = await seedFilterTags(database);
    await insertCalendarEvent(database, {
      end: "2026-04-14T10:00:00.000Z",
      name: "Long Watch",
      start: "2026-03-28T20:00:00.000Z",
      tags: [tags.aries],
    });
    await ingestAnalyticalData(database);
    index = await database.module.get(TagsService, { strict: false }).index();
    const keyOf = (id: string): string => index.keyById.get(id) ?? "";
    keys = {
      aries: keyOf(tags.aries.id),
      harmonic: keyOf(tags.harmonic.id),
      planet: keyOf(tags.planet.id),
      sign: keyOf(tags.sign.id),
    };
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  /** The `event key` pairs a level holds, from the SQL and from memory. */
  async function both(
    levels: EventGroupLevelInput[],
    dates?: DateRange,
  ): Promise<{ memory: string[][]; sql: string[][] }> {
    const { dataSource, module } = application.database;
    const grouping = module.get(GroupingService, { strict: false });
    const parsed = grouping.parse({
      levels: grouping.sanitize(index, levels).levels,
    });
    const events = await module
      .get(EventsService, { strict: false })
      .findEvents({ dates }, null, { index });
    grouping.annotate(events, parsed, { dates: dates ?? null, index });
    const compiler = module.get(GroupingSqlService, { strict: false });
    const sql: string[][] = [];

    // One level a statement, so each binds only the parameters it names.
    for (const level of parsed) {
      const own: unknown[] = [];
      const [relation] = compiler.compile([level], { dates, index }, own);
      const window =
        dates === undefined
          ? ""
          : ` where e.end_local_day >= '${dates[0]}' and e.start_local_day <= '${dates[1]}'`;
      const rows = await queryAnalytical<{ group_key: string; name: string }>(
        dataSource,
        `select e.name, g.group_key from calendar_events e join (${relation}) g on g.event_id = e.id${window}`,
        own,
      );
      sql.push(rows.map((row) => `${row.name}|${row.group_key}`).toSorted());
    }

    return {
      memory: parsed.map((_, level) =>
        events
          .flatMap((event) =>
            (event.groups[level] ?? []).map(
              ({ key }) => `${event.name}|${key}`,
            ),
          )
          .toSorted(),
      ),
      sql,
    };
  }

  it("groups by a tag's children and nests a calendar level under it", async () => {
    expect.hasAssertions();

    const found = await both([
      { field: `tag:${keys.sign}` },
      { field: "month" },
    ]);

    expect(found.sql[0]).toContain(`Long Watch|${keys.sign}_zodiac`);
    expect(found.sql[1]).toContain("Long Watch|month_2026_03");
    expect(found.sql).toStrictEqual(found.memory);
  });

  it("matches the in-memory grouping for every kind of level", async () => {
    expect.hasAssertions();

    const found = await both([
      { depth: 2, field: `tag:${keys.sign}` },
      { depth: 2, field: `tag:${keys.planet}` },
      { field: "tag:", parent: keys.planet },
      { field: "tag:*" },
      { field: "tag:", tags: [keys.aries, keys.planet, "weekday_4", "month"] },
    ]);
    // A second grouping: one holds at most 16 levels.
    const derived = await both([
      { field: "day" },
      { field: "year" },
      { field: "end_year" },
      { field: "week" },
      { field: "weekday" },
      { field: "hour" },
      { field: "end_day" },
      { field: "end_week" },
      { field: "end_month" },
      { field: "end_hour" },
      { field: "end-weekday" },
      { field: "duration" },
      { field: "during_day" },
      { field: "during_week" },
    ]);

    // A leaf above the asked depth: the event carries nothing beneath `moon`.
    expect(found.sql[1]).toContain(`Moon Conjunct Mars|${keys.planet}_moon`);
    expect(found.sql).toStrictEqual(found.memory);
    expect(derived.sql).toStrictEqual(derived.memory);
  });

  it("clips the covered periods to a time window", async () => {
    expect.hasAssertions();

    const found = await both(
      [
        { field: "during_month" },
        { field: "during_year" },
        { field: "during_day", tags: ["during_month_2026_04"] },
      ],
      ["2026-04-01", "2026-04-03"],
    );

    expect(found.sql[0]).toStrictEqual(["Long Watch|during_month_2026_04"]);
    expect(found.sql).toStrictEqual(found.memory);
  });

  it("returns no covered period for an event outside the queried days", async () => {
    expect.hasAssertions();

    const { dataSource, module } = application.database;
    const parameters: unknown[] = [];
    // Within one month, where only the guard drops an empty intersection.
    const [relation] = module
      .get(GroupingSqlService, { strict: false })
      .compile(
        [{ field: "during_month", tags: [] }],
        { dates: ["2026-03-10", "2026-03-20"], index },
        parameters,
      );
    const rows = await queryAnalytical<{ name: string }>(
      dataSource,
      `select e.name from calendar_events e join (${String(relation)}) g on g.event_id = e.id`,
      parameters,
    );

    expect(rows.map(({ name }) => name).toSorted()).toStrictEqual([
      "Equinox Watch",
      "Moon Conjunct Mars",
      "Sun Enters Aries",
    ]);
  });

  it("joins a filter and nested levels in one statement", async () => {
    expect.hasAssertions();

    const { dataSource, module } = application.database;
    const grouping = module.get(GroupingService, { strict: false });
    const levels = grouping.parse({
      levels: grouping.sanitize(index, [
        { field: `tag:${keys.sign}` },
        { field: "during_month" },
      ]).levels,
    });
    const parameters: unknown[] = [];
    const { filter } = module.get(FilteringService, { strict: false }).read(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: "has_any_of",
            path: [""],
            values: [keys.aries],
          },
        ],
      },
      index,
    );
    const condition = module
      .get(EventFilterSqlService, { strict: false })
      .compile(filter, index, parameters);
    const events = await module
      .get(EventsService, { strict: false })
      .findEvents({}, filter, { grouping: levels, index });
    const memory = new Map<string, number>();

    for (const event of events) {
      const [signs = [], months = []] = event.groups.map((found) =>
        found.map(({ key }) => key),
      );

      // An event with no key at a level counts in that level's Other group.
      for (const sign of signs.length > 0 ? signs : [null]) {
        for (const month of months.length > 0 ? months : [null]) {
          const pair = `${String(sign)}|${String(month)}`;
          memory.set(pair, (memory.get(pair) ?? 0) + 1);
        }
      }
    }

    const [sign, month] = module
      .get(GroupingSqlService, { strict: false })
      .compile(levels, { index }, parameters);
    const rows = await queryAnalytical<{
      count: string;
      month: string;
      sign: string;
    }>(
      dataSource,
      `select g0.group_key as sign, g1.group_key as month, count(distinct e.id) as count from calendar_events e left join (${String(sign)}) g0 on g0.event_id = e.id left join (${String(month)}) g1 on g1.event_id = e.id where ${String(condition)} group by g0.group_key, g1.group_key`,
      parameters,
    );

    expect(rows.length).toBeGreaterThan(1);
    expect(
      rows
        .map((row) => `${row.sign}|${row.month}|${String(Number(row.count))}`)
        .toSorted(),
    ).toStrictEqual(
      [...memory].map(([pair, count]) => `${pair}|${String(count)}`).toSorted(),
    );
  });
});
