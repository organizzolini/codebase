import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AnalyticalIngestService,
  QuerySqlGroupingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalyticalData,
  insertCalendarEvent,
  seedEvents,
  seedFilterAttributes,
  startEventsApplication,
} from "../../../../../../../testing/events-application";
import { AttributesService } from "../../../../../attributes/attributes.service";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventsBinder } from "../../../../../filtering/modules/events-binder/events-binder.entities";
import { GroupingService } from "../../grouping.service";

import { GroupingMapService } from "./grouping-map.service";

import type { EventsApplication } from "../../../../../../../testing/events-application";
import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type {
  EventGroupLevel,
  EventGroupLevelInput,
} from "../../grouping.types";

describe(GroupingMapService, { timeout: 60_000 }, () => {
  let analyticalIngestService: AnalyticalIngestService;

  let application: EventsApplication;
  let index: AttributeIndex;

  beforeAll(async () => {
    ({ instance: analyticalIngestService } = await buildTestingModule(
      AnalyticalIngestService,
    ));

    application = await startEventsApplication();
    const { database } = application;
    await seedEvents(database);
    const { aries } = await seedFilterAttributes(database);
    await insertCalendarEvent(database, {
      attributes: [aries],
      end: "2026-04-14T10:00:00.000Z",
      name: "Long Watch",
      start: "2026-03-28T20:00:00.000Z",
    });
    await ingestAnalyticalData(database);
    index = await database.module
      .get(AttributesService, { strict: false })
      .index();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  /** Each level's headings beside `filtering e`, from the shared builder. */
  function headings(
    grouping: readonly EventGroupLevel[],
    binder: EventsBinder,
  ): { join: string; slug: string }[] {
    const { module } = application.database;
    const map = module
      .get(GroupingMapService, { strict: false })
      .mapOf(grouping, index, binder);

    return grouping.map(({ field }, at) =>
      module
        .get(QuerySqlGroupingService, { strict: false })
        .compileHeadingJoin(field, { alias: `g${String(at)}`, binder, map }),
    );
  }

  /** The `event|key` pairs each level holds, a line a level. */
  async function pairs(levels: EventGroupLevelInput[]): Promise<string[]> {
    const { dataSource, module } = application.database;
    const grouping = module.get(GroupingService, { strict: false });
    const parsed = grouping.parse({
      levels: grouping.sanitize(index, levels).levels,
    });
    const lines: string[] = [];

    // One level a statement, so each binds only the parameters it names.
    for (const level of parsed) {
      const binder = new EventsBinder(null);
      const [heading] = headings([level], binder);
      const rows = await analyticalIngestService.query<{
        group_key: string;
        name: string;
      }>(
        dataSource,
        {
          sort: ["name", "group_key"],
          sql: `with ${binder.expressions.join(", ")}, filtering as (select * from events) select * from (select e.name, ${String(heading?.slug)} as group_key from filtering e${String(heading?.join)}) g where group_key is not null`,
        },
        [...binder.parameters],
      );
      lines.push(
        rows
          .map((row) => `${row.name}|${row.group_key}`)
          .toSorted()
          .join(", "),
      );
    }

    return lines;
  }

  it("groups by a field's values and nests a calendar level under it", async () => {
    expect.hasAssertions();

    const found = await pairs([
      { attributes: ["sign-aries", "sign-taurus"], field: "attribute:sign" },
      { field: "month" },
    ]);

    expect(found).toMatchInlineSnapshot(`
      [
        "Equinox Watch|sign-aries, Long Watch|sign-aries, Mars Retrograde|sign-taurus, Sun Enters Aries|sign-aries",
        "Equinox Watch|month-2026-03, Long Watch|month-2026-03, Mars Retrograde|month-2026-03, Moon Conjunct Mars|month-2026-03, Sun Enters Aries|month-2026-03",
      ]
    `);
  });

  it("groups by every kind of level", async () => {
    expect.hasAssertions();

    const found = await pairs([
      { attributes: ["body-mars", "body-moon"], field: "attribute:body" },
      { attributes: ["sign-taurus"], field: "attribute:sign" },
    ]);
    // A second grouping: one holds at most 16 levels.
    const derived = await pairs([
      { field: "day" },
      { field: "year" },
      { field: "end-year" },
      { field: "week" },
      { field: "weekday" },
      { field: "hour" },
      { field: "end-day" },
      { field: "end-week" },
      { field: "end-month" },
      { field: "end-hour" },
      { field: "end-weekday" },
      { field: "decade" },
      { field: "century" },
      { field: "end-decade" },
      { field: "end-century" },
    ]);

    expect(found).toMatchInlineSnapshot(`
      [
        "Mars Retrograde|body-mars, Moon Conjunct Mars|body-mars, Moon Conjunct Mars|body-moon",
        "Mars Retrograde|sign-taurus",
      ]
    `);
    expect(derived).toMatchInlineSnapshot(`
      [
        "Equinox Watch|day-2026-03-20, Long Watch|day-2026-03-28, Mars Retrograde|day-2026-03-04, Moon Conjunct Mars|day-2026-03-10, Sun Enters Aries|day-2026-03-20",
        "Equinox Watch|year-2026, Long Watch|year-2026, Mars Retrograde|year-2026, Moon Conjunct Mars|year-2026, Sun Enters Aries|year-2026",
        "Equinox Watch|end-year-2026, Long Watch|end-year-2026, Mars Retrograde|end-year-2026, Moon Conjunct Mars|end-year-2026, Sun Enters Aries|end-year-2026",
        "Equinox Watch|week-2026-03-15, Long Watch|week-2026-03-22, Mars Retrograde|week-2026-03-01, Moon Conjunct Mars|week-2026-03-08, Sun Enters Aries|week-2026-03-15",
        "Equinox Watch|weekday-5, Long Watch|weekday-6, Mars Retrograde|weekday-3, Moon Conjunct Mars|weekday-2, Sun Enters Aries|weekday-5",
        "Equinox Watch|hour-22, Long Watch|hour-16, Mars Retrograde|hour-22, Moon Conjunct Mars|hour-08, Sun Enters Aries|hour-05",
        "Equinox Watch|end-day-2026-03-21, Long Watch|end-day-2026-04-14, Mars Retrograde|end-day-2026-03-05, Moon Conjunct Mars|end-day-2026-03-10, Sun Enters Aries|end-day-2026-03-20",
        "Equinox Watch|end-week-2026-03-15, Long Watch|end-week-2026-04-12, Mars Retrograde|end-week-2026-03-01, Moon Conjunct Mars|end-week-2026-03-08, Sun Enters Aries|end-week-2026-03-15",
        "Equinox Watch|end-month-2026-03, Long Watch|end-month-2026-04, Mars Retrograde|end-month-2026-03, Moon Conjunct Mars|end-month-2026-03, Sun Enters Aries|end-month-2026-03",
        "Equinox Watch|end-hour-00, Long Watch|end-hour-06, Mars Retrograde|end-hour-00, Moon Conjunct Mars|end-hour-08, Sun Enters Aries|end-hour-05",
        "Equinox Watch|end-weekday-6, Long Watch|end-weekday-2, Mars Retrograde|end-weekday-4, Moon Conjunct Mars|end-weekday-2, Sun Enters Aries|end-weekday-5",
        "Equinox Watch|decade-2020, Long Watch|decade-2020, Mars Retrograde|decade-2020, Moon Conjunct Mars|decade-2020, Sun Enters Aries|decade-2020",
        "Equinox Watch|century-2000, Long Watch|century-2000, Mars Retrograde|century-2000, Moon Conjunct Mars|century-2000, Sun Enters Aries|century-2000",
        "Equinox Watch|end-decade-2020, Long Watch|end-decade-2020, Mars Retrograde|end-decade-2020, Moon Conjunct Mars|end-decade-2020, Sun Enters Aries|end-decade-2020",
        "Equinox Watch|end-century-2000, Long Watch|end-century-2000, Mars Retrograde|end-century-2000, Moon Conjunct Mars|end-century-2000, Sun Enters Aries|end-century-2000",
      ]
    `);
  });

  it("joins a filter and nested levels in one statement", async () => {
    expect.hasAssertions();

    const { dataSource, module } = application.database;
    const grouping = module.get(GroupingService, { strict: false });
    const levels = grouping.parse({
      levels: grouping.sanitize(index, [
        { attributes: ["sign-aries", "sign-taurus"], field: "attribute:sign" },
        { field: "end-month" },
      ]).levels,
    });
    const binder = new EventsBinder(null);
    const { condition } = await module
      .get(FilteringService, { strict: false })
      .compile(
        {
          filter: {
            condition: {
              field: "sign",
              operator: "is",
              values: ["sign-aries"],
            },
          },
        },
        index,
        binder,
      );
    const joins = binder.joins("e.id");
    const [sign, month] = headings(levels, binder);
    const rows = await analyticalIngestService.query<{
      count: string;
      month: string;
      sign: string;
    }>(
      dataSource,
      {
        sort: ["sign", "month"],
        sql: `with ${binder.expressions.join(", ")}, filtering as (select * from events e${joins} where ${condition}) select ${String(sign?.slug)} as sign, ${String(month?.slug)} as month, count(distinct e.id) as count from filtering e${String(sign?.join)}${String(month?.join)} group by 1, 2`,
      },
      [...binder.parameters],
    );

    expect(
      rows
        .map((row) => `${row.sign}|${row.month}|${String(Number(row.count))}`)
        .toSorted(),
    ).toMatchInlineSnapshot(`
      [
        "sign-aries|end-month-2026-03|2",
        "sign-aries|end-month-2026-04|1",
      ]
    `);
  });
});
