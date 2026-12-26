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
      { attributes: ["body-type"], field: "attribute:body-type" },
      { field: "attribute:*" },
      {
        attributes: ["sign-aries", "body", "weekday-4", "month"],
        field: "attribute:*",
      },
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

    // A field as its own pick holds the events carrying any of its values.
    expect(found).toMatchInlineSnapshot(`
      [
        "Mars Retrograde|body-mars, Moon Conjunct Mars|body-mars, Moon Conjunct Mars|body-moon",
        "Mars Retrograde|body-type, Moon Conjunct Mars|body-type",
        "",
        "Equinox Watch|month-2026-03, Equinox Watch|sign-aries, Long Watch|month-2026-03, Long Watch|sign-aries, Mars Retrograde|body, Mars Retrograde|month-2026-03, Moon Conjunct Mars|body, Moon Conjunct Mars|month-2026-03, Sun Enters Aries|month-2026-03, Sun Enters Aries|sign-aries",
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
    const { condition, parameters } = await module
      .get(FilteringService, { strict: false })
      .compile(
        {
          condition: {
            field: "sign",
            operator: "is",
            values: ["sign-aries"],
          },
        },
        { dates: null, index },
      );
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
        "sign-aries|end-month-2026-03|2",
        "sign-aries|end-month-2026-04|1",
      ]
    `);
  });
});
