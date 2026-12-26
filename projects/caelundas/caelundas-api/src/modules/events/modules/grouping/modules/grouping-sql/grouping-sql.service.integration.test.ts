import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AnalyticalIngestService } from "@codebase/persistence";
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
import { EventFilterSqlService } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.service";
import { GroupingService } from "../../grouping.service";

import { GroupingSqlService } from "./grouping-sql.service";

import type { EventsApplication } from "../../../../../../../testing/events-application";
import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { EventGroupLevelInput } from "../../grouping.types";
import type { GroupingSource } from "./grouping-sql.types";

const SOURCE: GroupingSource = {
  events: "calendar_events",
  links: "calendar_event_attributes",
};

describe(GroupingSqlService, { timeout: 60_000 }, () => {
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

  /** The `event|key` pairs each level holds, a line a level. */
  async function pairs(levels: EventGroupLevelInput[]): Promise<string[]> {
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
      const [relation] = compiler.compile([level], {
        index,
        parameters: own,
        source: SOURCE,
      });
      const rows = await analyticalIngestService.query<{
        group_key: string;
        name: string;
      }>(
        dataSource,
        {
          sort: ["e.name", "g.group_key"],
          sql: `select e.name, g.group_key from calendar_events e join (${String(relation)}) g on g.event_id = e.id`,
        },
        own,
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
      { attributes: ["sign_aries", "sign_taurus"], field: "attribute:sign" },
      { field: "month" },
    ]);

    expect(found).toMatchInlineSnapshot(`
      [
        "Equinox Watch|sign_aries, Long Watch|sign_aries, Mars Retrograde|sign_taurus, Sun Enters Aries|sign_aries",
        "Equinox Watch|month_2026_03, Long Watch|month_2026_03, Mars Retrograde|month_2026_03, Moon Conjunct Mars|month_2026_03, Sun Enters Aries|month_2026_03",
      ]
    `);
  });

  it("groups by every kind of level", async () => {
    expect.hasAssertions();

    const found = await pairs([
      { attributes: ["body_mars", "body_moon"], field: "attribute:body" },
      { attributes: ["body-type"], field: "attribute:body-type" },
      { field: "attribute:*" },
      {
        attributes: ["sign_aries", "body", "weekday_4", "month"],
        field: "attribute:*",
      },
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
      { field: "end_weekday" },
      { field: "decade" },
      { field: "century" },
      { field: "end_decade" },
      { field: "end_century" },
    ]);

    // A field as its own pick holds the events carrying any of its values.
    expect(found).toMatchInlineSnapshot(`
      [
        "Mars Retrograde|body_mars, Moon Conjunct Mars|body_mars, Moon Conjunct Mars|body_moon",
        "Mars Retrograde|body-type, Moon Conjunct Mars|body-type",
        "",
        "Equinox Watch|month_2026_03, Equinox Watch|sign_aries, Long Watch|month_2026_03, Long Watch|sign_aries, Mars Retrograde|body, Mars Retrograde|month_2026_03, Moon Conjunct Mars|body, Moon Conjunct Mars|month_2026_03, Sun Enters Aries|month_2026_03, Sun Enters Aries|sign_aries",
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
        "Equinox Watch|decade_2020, Long Watch|decade_2020, Mars Retrograde|decade_2020, Moon Conjunct Mars|decade_2020, Sun Enters Aries|decade_2020",
        "Equinox Watch|century_2000, Long Watch|century_2000, Mars Retrograde|century_2000, Moon Conjunct Mars|century_2000, Sun Enters Aries|century_2000",
        "Equinox Watch|end_decade_2020, Long Watch|end_decade_2020, Mars Retrograde|end_decade_2020, Moon Conjunct Mars|end_decade_2020, Sun Enters Aries|end_decade_2020",
        "Equinox Watch|end_century_2000, Long Watch|end_century_2000, Mars Retrograde|end_century_2000, Moon Conjunct Mars|end_century_2000, Sun Enters Aries|end_century_2000",
      ]
    `);
  });

  it("joins a filter and nested levels in one statement", async () => {
    expect.hasAssertions();

    const { dataSource, module } = application.database;
    const grouping = module.get(GroupingService, { strict: false });
    const levels = grouping.parse({
      levels: grouping.sanitize(index, [
        { attributes: ["sign_aries", "sign_taurus"], field: "attribute:sign" },
        { field: "end_month" },
      ]).levels,
    });
    const parameters: unknown[] = [];
    const { filter } = module.get(FilteringService, { strict: false }).read({
      combinator: "and",
      rules: [
        {
          filterOperator: "is_any_of",
          path: [""],
          values: ["sign_aries"],
        },
      ],
    });
    const condition = module
      .get(EventFilterSqlService, { strict: false })
      .compile(filter, { index }, parameters);
    const [sign, month] = module
      .get(GroupingSqlService, { strict: false })
      .compile(levels, { index, parameters, source: SOURCE });
    const rows = await analyticalIngestService.query<{
      count: string;
      month: string;
      sign: string;
    }>(
      dataSource,
      {
        sort: ["sign", "month"],
        sql: `select g0.group_key as sign, g1.group_key as month, count(distinct e.id) as count from calendar_events e left join (${String(sign)}) g0 on g0.event_id = e.id left join (${String(month)}) g1 on g1.event_id = e.id where ${String(condition)} group by g0.group_key, g1.group_key`,
      },
      parameters,
    );

    expect(
      rows
        .map((row) => `${row.sign}|${row.month}|${String(Number(row.count))}`)
        .toSorted(),
    ).toMatchInlineSnapshot(`
      [
        "sign_aries|end_month_2026_03|2",
        "sign_aries|end_month_2026_04|1",
      ]
    `);
  });
});
