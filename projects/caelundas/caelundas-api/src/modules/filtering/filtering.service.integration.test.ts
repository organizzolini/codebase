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
} from "../../../testing/events-application";
import { AttributesService } from "../attributes/attributes.service";
import { EventsService } from "../events/events.service";
import { EventsQueryService } from "../events/modules/events-query/events-query.service";

import { FilteringService } from "./filtering.service";

import type { EventsApplication } from "../../../testing/events-application";
import type { AttributeIndex } from "../attributes/attributes.types";
import type { QuerySqlNode, QuerySqlOperator } from "@codebase/persistence";

/** One condition of a filter tree. */
function on(
  field: string,
  operator: QuerySqlOperator,
  ...values: string[]
): QuerySqlNode {
  return { condition: { field, operator, values } };
}

describe(FilteringService, { timeout: 60_000 }, () => {
  let analyticalIngestService: AnalyticalIngestService;

  let application: EventsApplication;
  let index: AttributeIndex;
  let aries: Awaited<ReturnType<typeof seedFilterAttributes>>["aries"];
  let keys: Record<"aries" | "harmonic" | "planet" | "sign", string>;

  beforeAll(async () => {
    ({ instance: analyticalIngestService } = await buildTestingModule(
      AnalyticalIngestService,
    ));

    application = await startEventsApplication();
    const { database } = application;
    await seedEvents(database);
    const attributes = await seedFilterAttributes(database);
    await insertCalendarEvent(database, {
      attributes: [attributes.aries],
      end: "2026-04-14T10:00:00.000Z",
      name: "Long Watch",
      start: "2026-03-28T20:00:00.000Z",
    });
    await ingestAnalyticalData(database);
    ({ aries } = attributes);
    index = await database.module
      .get(AttributesService, { strict: false })
      .index();
    const keyOf = (id: string): string => index.keyById.get(id) ?? "";
    keys = {
      aries: keyOf(attributes.aries.id),
      harmonic: keyOf(attributes.harmonic.id),
      planet: keyOf(attributes.planet.id),
      sign: keyOf(attributes.sign.id),
    };
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  /** The condition a filter compiles to and the event names it keeps. */
  async function keep(
    root: QuerySqlNode,
  ): Promise<{ condition: null | string; names: string[] }> {
    const { dataSource, module } = application.database;
    const { binder, condition } = await module
      .get(FilteringService, { strict: false })
      .compile(root, { dates: null, index });
    const rows = await analyticalIngestService.query<{ name: string }>(
      dataSource,
      {
        sort: ["e.name"],
        sql: `select e.name from calendar_events e where ${condition ?? "true"}`,
      },
      binder.parameters,
    );

    return { condition, names: rows.map(({ name }) => name).toSorted() };
  }

  it("keeps the events of every kind of condition", async () => {
    expect.hasAssertions();

    const { aries: sign, harmonic, planet } = keys;
    const parent = keys.sign;
    const conditions: QuerySqlNode[] = [
      { or: [on(planet, "is", planet), on(parent, "is", sign)] },
      on(planet, "is", "nobody"),
      on(parent, "any"),
      on(parent, "all-of", sign),
      {
        or: [
          on("month", "is", "month-2026-03"),
          on("week", "is", "week-2026-04-05"),
        ],
      },
      on("end-month", "is", "end-month-2026-04"),
      {
        or: [on("year", "is", "year-2026"), on("day", "is", "day-2026-03-20")],
      },
      {
        or: [on("end-hour", "is", "end-hour-05"), on("hour", "is", "hour-16")],
      },
      {
        or: [
          on("weekday", "is", "weekday-5"),
          on("end-weekday", "is", "end-weekday-2"),
        ],
      },
      on("weekday", "is", "4", "5"),
      on("hour", "between", "4", "16"),
      on("hour", "greater-than", "5"),
      on("hour", "is", "5"),
      on("duration", "at-least", "90"),
      on("duration", "between", "1", "200"),
      on("date", "between", "2026-03-10", "2026-03-20"),
      on("text", "contains", "MARS"),
      on("text", "contains", "watch"),
      on(harmonic, "is", "6"),
      on(harmonic, "between", "2", "6"),
      on(harmonic, "is", harmonic),
    ];

    const kept: string[] = [];

    for (const node of conditions) {
      for (const root of [node, { not: node }]) {
        const found = await keep(root);

        // Attribute keys differ by run, so each is written by its name.
        const written = Object.entries(keys).reduce(
          (text, [name, key]) => text.replaceAll(key, name),
          JSON.stringify(root).replaceAll(
            /\{"condition":\{"field":"([^"]*)","operator":"([^"]*)","values":\[([^\]]*)\]\}\}/gu,
            (_match, field: string, operator: string, values: string) =>
              `${field} ${operator} ${values.replaceAll('"', "")}`,
          ),
        );
        kept.push(`${written}: ${found.names.join(", ")}`);
      }
    }

    expect(kept).toMatchInlineSnapshot(`
      [
        "{"or":[planet is planet,sign is aries]}: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "{"not":{"or":[planet is planet,sign is aries]}}: ",
        "planet is nobody: ",
        "{"not":planet is nobody}: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "sign any : Equinox Watch, Long Watch, Mars Retrograde, Sun Enters Aries",
        "{"not":sign any }: Moon Conjunct Mars",
        "sign all-of aries: Equinox Watch, Long Watch, Sun Enters Aries",
        "{"not":sign all-of aries}: Mars Retrograde, Moon Conjunct Mars",
        "{"or":[month is month-2026-03,week is week-2026-04-05]}: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "{"not":{"or":[month is month-2026-03,week is week-2026-04-05]}}: ",
        "end-month is end-month-2026-04: Long Watch",
        "{"not":end-month is end-month-2026-04}: Equinox Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "{"or":[year is year-2026,day is day-2026-03-20]}: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "{"not":{"or":[year is year-2026,day is day-2026-03-20]}}: ",
        "{"or":[end-hour is end-hour-05,hour is hour-16]}: Long Watch, Sun Enters Aries",
        "{"not":{"or":[end-hour is end-hour-05,hour is hour-16]}}: Equinox Watch, Mars Retrograde, Moon Conjunct Mars",
        "{"or":[weekday is weekday-5,end-weekday is end-weekday-2]}: Equinox Watch, Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "{"not":{"or":[weekday is weekday-5,end-weekday is end-weekday-2]}}: Mars Retrograde",
        "weekday is 4,5: Equinox Watch, Sun Enters Aries",
        "{"not":weekday is 4,5}: Long Watch, Mars Retrograde, Moon Conjunct Mars",
        "hour between 4,16: Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "{"not":hour between 4,16}: Equinox Watch, Mars Retrograde",
        "hour greater-than 5: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars",
        "{"not":hour greater-than 5}: Sun Enters Aries",
        "hour is 5: Sun Enters Aries",
        "{"not":hour is 5}: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars",
        "duration at-least 90: Equinox Watch, Long Watch, Mars Retrograde",
        "{"not":duration at-least 90}: Moon Conjunct Mars, Sun Enters Aries",
        "duration between 1,200: Equinox Watch, Mars Retrograde",
        "{"not":duration between 1,200}: Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "date between 2026-03-10,2026-03-20: Equinox Watch, Moon Conjunct Mars, Sun Enters Aries",
        "{"not":date between 2026-03-10,2026-03-20}: Long Watch, Mars Retrograde",
        "text contains MARS: Mars Retrograde, Moon Conjunct Mars",
        "{"not":text contains MARS}: Equinox Watch, Long Watch, Sun Enters Aries",
        "text contains watch: Equinox Watch, Long Watch",
        "{"not":text contains watch}: Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "harmonic is 6: Equinox Watch",
        "{"not":harmonic is 6}: Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "harmonic between 2,6: Equinox Watch, Moon Conjunct Mars",
        "{"not":harmonic between 2,6}: Long Watch, Mars Retrograde, Sun Enters Aries",
        "harmonic is harmonic: Equinox Watch, Moon Conjunct Mars, Sun Enters Aries",
        "{"not":harmonic is harmonic}: Long Watch, Mars Retrograde",
      ]
    `);
  });

  it("binds a reader's values, never writing them into the SQL", async () => {
    expect.hasAssertions();

    const injected = "' or true --";
    const found = await keep({
      and: [
        on("text", "contains", injected),
        { not: on(keys.sign, "is", injected) },
      ],
    });

    expect(found.condition).not.toContain(injected);
    expect(found.names).toStrictEqual([]);
  });

  // Last: it adds an event, which the snapshots above do not expect.
  it("answers a queried window as without its bound on the attribute links", async () => {
    expect.hasAssertions();

    const { database } = application;
    await insertCalendarEvent(database, {
      attributes: [aries],
      end: "2026-03-15T00:00:00.000Z",
      name: "Ancient Watch",
      start: "2019-01-01T00:00:00.000Z",
    });
    await ingestAnalyticalData(database);

    const events = database.module.get(EventsService, { strict: false });
    const compiler = database.module.get(EventsQueryService, { strict: false });
    const dates = ["2026-03-10", "2026-03-20"] as const;
    const within = on("date", "between", ...dates);
    const filters: QuerySqlNode[] = [
      { or: [on(keys.sign, "is", keys.aries), on(keys.planet, "any")] },
      { not: on(keys.sign, "is", keys.aries) },
      on(keys.sign, "any", keys.aries),
      on(keys.harmonic, "is", "6"),
    ];

    for (const filter of filters) {
      const root = { and: [within, filter] };
      const matched = await compiler.match({ dates, filter: root, index });
      const rows = await events.query<{ name: string }>({
        parameters: [...matched.binder.parameters],
        sort: ["e.id"],
        sql: matched.sql,
      });
      const unbounded = await keep(root);

      expect(matched.sql).toContain("select min(b.start)");
      expect(rows.map(({ name }) => name).toSorted()).toStrictEqual(
        unbounded.names,
      );
    }

    const first = await keep({ and: [within, on(keys.sign, "any")] });

    expect(first.names).toContain("Ancient Watch");

    const all = await compiler.match({
      dates: null,
      filter: on(keys.sign, "any"),
      index,
    });

    expect(all.sql).not.toContain("select min(b.start)");
  });
});
