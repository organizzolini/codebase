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
import { EventsSpanService } from "../../../events-query/modules/events-span/events-span.service";
import { GroupingService } from "../../grouping.service";

import { GroupingSqlService } from "./grouping-sql.service";

import type { EventsApplication } from "../../../../../../../testing/events-application";
import type { DateRange } from "../../../../../filtering/filtering.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { EventGroupLevelInput } from "../../grouping.types";
import type { GroupingSource } from "./grouping-sql.types";

const SOURCE: GroupingSource = {
  days: "span_days",
  events: "calendar_events",
  links: "calendar_event_tags",
};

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

  /** The clause of the read's days, as the one statement opens with it. */
  function withSpanDays(
    dates: DateRange | undefined,
    parameters: unknown[],
  ): string {
    const spanDays = application.database.module
      .get(EventsSpanService, { strict: false })
      .compileDays(dates ?? null, "calendar_events", parameters);

    return `with span_days as (select * from ${spanDays} as d)`;
  }

  /**
   * The `event|key` pairs each level holds, a line a level, tag keys written by
   * their names since they differ by run.
   */
  async function pairs(
    levels: EventGroupLevelInput[],
    dates?: DateRange,
  ): Promise<string[]> {
    const { dataSource, module } = application.database;
    const grouping = module.get(GroupingService, { strict: false });
    const parsed = grouping.parse({
      levels: grouping.sanitize(index, levels).levels,
    });
    const compiler = module.get(GroupingSqlService, { strict: false });
    const lines: string[] = [];

    // One level a statement, so each binds only the parameters it names.
    for (const level of parsed) {
      const own: unknown[] = [];
      const days = withSpanDays(dates, own);
      const [relation] = compiler.compile([level], {
        index,
        parameters: own,
        source: SOURCE,
      });
      const window =
        dates === undefined
          ? ""
          : ` where e.end_local_day >= '${dates[0]}' and e.start_local_day <= '${dates[1]}'`;
      const rows = await queryAnalytical<{ group_key: string; name: string }>(
        dataSource,
        `${days} select e.name, g.group_key from calendar_events e join (${relation}) g on g.event_id = e.id${window}`,
        own,
      );
      lines.push(
        rows
          .map((row) => `${row.name}|${write(row.group_key)}`)
          .toSorted()
          .join(", "),
      );
    }

    return lines;
  }

  /** A key with the run's tag keys written by their names. */
  function write(key: string): string {
    return Object.entries(keys).reduce(
      (text, [name, tag]) => text.replaceAll(tag, name),
      key,
    );
  }

  it("groups by a tag's children and nests a calendar level under it", async () => {
    expect.hasAssertions();

    const found = await pairs([
      { field: `tag:${keys.sign}` },
      { field: "month" },
    ]);

    expect(found).toMatchInlineSnapshot(`
      [
        "Equinox Watch|sign_zodiac, Long Watch|sign_zodiac, Mars Retrograde|sign_transit, Mars Retrograde|sign_zodiac, Sun Enters Aries|sign_transit, Sun Enters Aries|sign_zodiac",
        "Equinox Watch|month_2026_03, Long Watch|month_2026_03, Mars Retrograde|month_2026_03, Moon Conjunct Mars|month_2026_03, Sun Enters Aries|month_2026_03",
      ]
    `);
  });

  it("groups by every kind of level", async () => {
    expect.hasAssertions();

    const found = await pairs([
      { depth: 2, field: `tag:${keys.sign}` },
      { depth: 2, field: `tag:${keys.planet}` },
      { field: "tag:", parent: keys.planet },
      { field: "tag:*" },
      { field: "tag:", tags: [keys.aries, keys.planet, "weekday_4", "month"] },
    ]);
    // A second grouping: one holds at most 16 levels.
    const derived = await pairs([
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

    // Line two holds a leaf above the asked depth: nothing beneath `moon`.
    expect(found).toMatchInlineSnapshot(`
      [
        "Equinox Watch|aries, Long Watch|aries, Mars Retrograde|sign_transit_full, Mars Retrograde|sign_zodiac_taurus, Sun Enters Aries|aries, Sun Enters Aries|sign_transit_full",
        "Mars Retrograde|planet_mars_retrograde, Moon Conjunct Mars|planet_moon",
        "Mars Retrograde|planet_mars, Moon Conjunct Mars|planet_moon",
        "",
        "Equinox Watch|aries, Equinox Watch|month_2026_03, Long Watch|aries, Long Watch|month_2026_03, Mars Retrograde|month_2026_03, Mars Retrograde|planet, Moon Conjunct Mars|month_2026_03, Moon Conjunct Mars|planet, Sun Enters Aries|aries, Sun Enters Aries|month_2026_03",
      ]
    `);
    expect(derived).toMatchInlineSnapshot(`
      [
        "Equinox Watch|day_2026_03_20, Long Watch|day_2026_03_28, Mars Retrograde|day_2026_03_04, Moon Conjunct Mars|day_2026_03_10, Sun Enters Aries|day_2026_03_20",
        "Equinox Watch|year_2026, Long Watch|year_2026, Mars Retrograde|year_2026, Moon Conjunct Mars|year_2026, Sun Enters Aries|year_2026",
        "Equinox Watch|end_year_2026, Long Watch|end_year_2026, Mars Retrograde|end_year_2026, Moon Conjunct Mars|end_year_2026, Sun Enters Aries|end_year_2026",
        "Equinox Watch|week_2026_03_15, Long Watch|week_2026_03_22, Mars Retrograde|week_2026_03_01, Moon Conjunct Mars|week_2026_03_08, Sun Enters Aries|week_2026_03_15",
        "Equinox Watch|weekday_5, Long Watch|weekday_6, Mars Retrograde|weekday_3, Moon Conjunct Mars|weekday_2, Sun Enters Aries|weekday_5",
        "Equinox Watch|hour_22, Long Watch|hour_16, Mars Retrograde|hour_22, Moon Conjunct Mars|hour_08, Sun Enters Aries|hour_05",
        "Equinox Watch|end_day_2026_03_21, Long Watch|end_day_2026_04_14, Mars Retrograde|end_day_2026_03_05, Moon Conjunct Mars|end_day_2026_03_10, Sun Enters Aries|end_day_2026_03_20",
        "Equinox Watch|end_week_2026_03_15, Long Watch|end_week_2026_04_12, Mars Retrograde|end_week_2026_03_01, Moon Conjunct Mars|end_week_2026_03_08, Sun Enters Aries|end_week_2026_03_15",
        "Equinox Watch|end_month_2026_03, Long Watch|end_month_2026_04, Mars Retrograde|end_month_2026_03, Moon Conjunct Mars|end_month_2026_03, Sun Enters Aries|end_month_2026_03",
        "Equinox Watch|end_hour_00, Long Watch|end_hour_06, Mars Retrograde|end_hour_00, Moon Conjunct Mars|end_hour_08, Sun Enters Aries|end_hour_05",
        "Equinox Watch|end_weekday_6, Long Watch|end_weekday_2, Mars Retrograde|end_weekday_4, Moon Conjunct Mars|end_weekday_2, Sun Enters Aries|end_weekday_5",
        "Equinox Watch|duration_hours, Long Watch|duration_weeks, Mars Retrograde|duration_hours, Moon Conjunct Mars|duration_instant, Sun Enters Aries|duration_instant",
        "Equinox Watch|during_day_2026_03_20, Equinox Watch|during_day_2026_03_21, Long Watch|during_day_2026_03_28, Long Watch|during_day_2026_03_29, Long Watch|during_day_2026_03_30, Long Watch|during_day_2026_03_31, Long Watch|during_day_2026_04_01, Long Watch|during_day_2026_04_02, Long Watch|during_day_2026_04_03, Long Watch|during_day_2026_04_04, Long Watch|during_day_2026_04_05, Long Watch|during_day_2026_04_06, Long Watch|during_day_2026_04_07, Long Watch|during_day_2026_04_08, Long Watch|during_day_2026_04_09, Long Watch|during_day_2026_04_10, Long Watch|during_day_2026_04_11, Long Watch|during_day_2026_04_12, Long Watch|during_day_2026_04_13, Long Watch|during_day_2026_04_14, Mars Retrograde|during_day_2026_03_04, Mars Retrograde|during_day_2026_03_05, Moon Conjunct Mars|during_day_2026_03_10, Sun Enters Aries|during_day_2026_03_20",
        "Equinox Watch|during_week_2026_03_15, Long Watch|during_week_2026_03_22, Long Watch|during_week_2026_03_29, Long Watch|during_week_2026_04_05, Long Watch|during_week_2026_04_12, Mars Retrograde|during_week_2026_03_01, Moon Conjunct Mars|during_week_2026_03_08, Sun Enters Aries|during_week_2026_03_15",
      ]
    `);
  });

  it("clips the covered periods to a time window", async () => {
    expect.hasAssertions();

    const found = await pairs(
      [
        { field: "during_month" },
        { field: "during_year" },
        { field: "during_day", tags: ["during_month_2026_04"] },
      ],
      ["2026-04-01", "2026-04-03"],
    );

    expect(found).toMatchInlineSnapshot(`
      [
        "Long Watch|during_month_2026_04",
        "Long Watch|during_year_2026",
        "Long Watch|during_month_2026_04",
      ]
    `);
  });

  it("returns no covered period for an event outside the queried days", async () => {
    expect.hasAssertions();

    const { dataSource, module } = application.database;
    const parameters: unknown[] = [];
    const days = withSpanDays(["2026-03-10", "2026-03-20"], parameters);
    // Within one month, where only the guard drops an empty intersection.
    const [relation] = module
      .get(GroupingSqlService, { strict: false })
      .compile([{ field: "during_month", tags: [] }], {
        index,
        parameters,
        source: SOURCE,
      });
    const rows = await queryAnalytical<{ name: string }>(
      dataSource,
      `${days} select e.name from calendar_events e join (${String(relation)}) g on g.event_id = e.id`,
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
    const days = withSpanDays(undefined, parameters);
    const { filter } = module.get(FilteringService, { strict: false }).read({
      combinator: "and",
      rules: [
        {
          filterOperator: "is_any_of",
          path: [""],
          values: [keys.aries],
        },
      ],
    });
    const condition = module
      .get(EventFilterSqlService, { strict: false })
      .compile(filter, { index }, parameters);
    const [sign, month] = module
      .get(GroupingSqlService, { strict: false })
      .compile(levels, { index, parameters, source: SOURCE });
    const rows = await queryAnalytical<{
      count: string;
      month: string;
      sign: string;
    }>(
      dataSource,
      `${days} select g0.group_key as sign, g1.group_key as month, count(distinct e.id) as count from calendar_events e left join (${String(sign)}) g0 on g0.event_id = e.id left join (${String(month)}) g1 on g1.event_id = e.id where ${String(condition)} group by g0.group_key, g1.group_key`,
      parameters,
    );

    expect(
      rows
        .map(
          (row) =>
            `${write(row.sign)}|${write(row.month)}|${String(Number(row.count))}`,
        )
        .toSorted(),
    ).toMatchInlineSnapshot(`
      [
        "sign_transit|during_month_2026_03|1",
        "sign_zodiac|during_month_2026_03|3",
        "sign_zodiac|during_month_2026_04|1",
      ]
    `);
  });
});
