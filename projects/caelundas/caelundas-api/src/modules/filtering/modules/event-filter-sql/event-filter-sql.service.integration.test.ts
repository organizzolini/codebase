import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { queryAnalytical } from "@codebase/persistence";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalyticalData,
  insertCalendarEvent,
  seedEvents,
  seedFilterTags,
  startEventsApplication,
} from "../../../../../testing/events-application";
import { EventsService } from "../../../events/events.service";
import { EventsQueryService } from "../../../events/modules/events-query/events-query.service";
import { TagsService } from "../../../tags/tags.service";
import { FilteringService } from "../../filtering.service";

import { EventFilterSqlService } from "./event-filter-sql.service";

import type { EventsApplication } from "../../../../../testing/events-application";
import type { TagIndex } from "../../../tags/tags.types";
import type { FilterOperator } from "../../event-filter-rule.entities";
import type { EventFilterGroupInput } from "../../filtering.types";

/** A group of rules as a query sends it. */
function group(
  rules: NonNullable<EventFilterGroupInput["rules"]>,
  combinator: "and" | "or" = "and",
  groups: EventFilterGroupInput[] = [],
): EventFilterGroupInput {
  return { combinator, groups, rules };
}

/** One rule as a query sends it. */
function rule(
  path: string,
  filterOperator: string,
  values: string[],
  negated = false,
): NonNullable<EventFilterGroupInput["rules"]>[number] {
  return {
    filterOperator: filterOperator as FilterOperator,
    negated,
    path: path.split("."),
    values,
  };
}

describe(EventFilterSqlService, { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let index: TagIndex;
  let aries: Awaited<ReturnType<typeof seedFilterTags>>["aries"];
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
    ({ aries } = tags);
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

  /** The condition a filter compiles to and the event names it keeps. */
  async function keep(
    input: EventFilterGroupInput,
  ): Promise<{ condition: null | string; names: string[] }> {
    const { dataSource, module } = application.database;
    const filtering = module.get(FilteringService, { strict: false });
    const { filter } = filtering.read(input);
    const parameters: unknown[] = [];
    const condition = module
      .get(EventFilterSqlService, { strict: false })
      .compile(filter, { index }, parameters);
    const rows = await queryAnalytical<{ name: string }>(
      dataSource,
      `select e.name from calendar_events e where ${condition ?? "true"}`,
      parameters,
    );

    return { condition, names: rows.map(({ name }) => name).toSorted() };
  }

  it("keeps the events a tag filter keeps", async () => {
    expect.hasAssertions();

    const found = await keep(group([rule("", "is_any_of", [keys.aries])]));

    expect(found.names).toStrictEqual([
      "Equinox Watch",
      "Long Watch",
      "Sun Enters Aries",
    ]);
  });

  it("keeps the events a time window keeps", async () => {
    expect.hasAssertions();

    const found = await keep(
      group([rule("date", "between", ["2026-03-10", "2026-03-20"])]),
    );

    expect(found.names).toStrictEqual([
      "Equinox Watch",
      "Moon Conjunct Mars",
      "Sun Enters Aries",
    ]);
  });

  it("keeps the events a nested group keeps", async () => {
    expect.hasAssertions();

    const found = await keep(
      group([rule("date", "between", ["2026-03-01", "2026-03-31"])], "and", [
        group([], "or", [
          group([
            rule("", "is_any_of", [keys.sign]),
            rule("", "is_any_of", [keys.planet]),
          ]),
          group([rule("", "is_none_of", [keys.sign])]),
        ]),
      ]),
    );

    expect(found.names).toMatchInlineSnapshot(`
      [
        "Mars Retrograde",
        "Moon Conjunct Mars",
      ]
    `);
  });

  it("ands the flat unions of separate facets", async () => {
    expect.hasAssertions();

    const found = await keep(
      group([
        rule("", "is_any_of", [keys.planet, keys.aries]),
        rule("", "is_any_of", [keys.sign]),
      ]),
    );

    expect(found.names).toMatchInlineSnapshot(`
      [
        "Equinox Watch",
        "Long Watch",
        "Mars Retrograde",
        "Sun Enters Aries",
      ]
    `);
  });

  it("keeps the events of every kind of rule", async () => {
    expect.hasAssertions();

    const rules: [string, string, string[]][] = [
      ["", "is_any_of", [keys.planet, keys.aries]],
      ["", "is_none_of", [keys.planet]],
      ["", "is_any_of", ["nobody"]],
      ["", "is_any_of", ["month_2026_03", "during_week_2026_04_05"]],
      ["", "is_any_of", ["end_month_2026_04"]],
      ["", "is_any_of", ["year_2026", "day_2026_03_20"]],
      ["", "is_any_of", ["end_hour_05", "hour_16"]],
      ["", "is_any_of", ["weekday_5", "end_weekday_2"]],
      ["", "is_any_of", ["duration_instant", "duration_weeks"]],
      ["duration", "is_any_of", ["hours"]],
      ["duration", "is_none_of", ["hours", "days"]],
      ["weekday", "is_any_of", ["4", "5"]],
      ["hour", "between", ["4", "16"]],
      ["hour", "gt", ["5"]],
      ["hour", "neq", ["5"]],
      ["duration-minutes", "gte", ["90"]],
      ["duration-minutes", "not_between", ["1", "200"]],
      ["date", "not_between", ["2026-03-10", "2026-03-20"]],
      ["text", "contains", ["MARS"]],
      ["text", "not_contains", ["watch"]],
      ["end_weekday", "is_none_of", ["weekday_2"]],
      [`tag:${keys.harmonic}`, "eq", ["6"]],
      [`tag:${keys.harmonic}`, "neq", ["6"]],
      [`tag:${keys.harmonic}`, "between", ["2", "6"]],
      [`tag:${keys.harmonic}`, "is_any_of", [keys.harmonic]],
    ];

    const kept: string[] = [];

    for (const [path, operator, values] of rules) {
      for (const negated of [false, true]) {
        const found = await keep(
          group([rule(path, operator, values, negated)]),
        );

        // A rule the compiler drops would keep everything untested.
        expect(found.condition).not.toBeNull();

        // Tag keys differ by run, so each is written by its name.
        const written = Object.entries(keys).reduce(
          (text, [name, key]) => text.replaceAll(key, name),
          `${negated ? "not " : ""}${path} ${operator} ${values.join(",")}`,
        );
        kept.push(`${written}: ${found.names.join(", ")}`);
      }
    }

    expect(kept).toMatchInlineSnapshot(`
      [
        " is_any_of planet,aries: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "not  is_any_of planet,aries: ",
        " is_none_of planet: Equinox Watch, Long Watch, Sun Enters Aries",
        "not  is_none_of planet: Mars Retrograde, Moon Conjunct Mars",
        " is_any_of nobody: ",
        "not  is_any_of nobody: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        " is_any_of month_2026_03,during_week_2026_04_05: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "not  is_any_of month_2026_03,during_week_2026_04_05: ",
        " is_any_of end_month_2026_04: Long Watch",
        "not  is_any_of end_month_2026_04: Equinox Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        " is_any_of year_2026,day_2026_03_20: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "not  is_any_of year_2026,day_2026_03_20: ",
        " is_any_of end_hour_05,hour_16: Long Watch, Sun Enters Aries",
        "not  is_any_of end_hour_05,hour_16: Equinox Watch, Mars Retrograde, Moon Conjunct Mars",
        " is_any_of weekday_5,end_weekday_2: Equinox Watch, Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "not  is_any_of weekday_5,end_weekday_2: Mars Retrograde",
        " is_any_of duration_instant,duration_weeks: Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "not  is_any_of duration_instant,duration_weeks: Equinox Watch, Mars Retrograde",
        "duration is_any_of hours: Equinox Watch, Mars Retrograde",
        "not duration is_any_of hours: Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "duration is_none_of hours,days: Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "not duration is_none_of hours,days: Equinox Watch, Mars Retrograde",
        "weekday is_any_of 4,5: Equinox Watch, Sun Enters Aries",
        "not weekday is_any_of 4,5: Long Watch, Mars Retrograde, Moon Conjunct Mars",
        "hour between 4,16: Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "not hour between 4,16: Equinox Watch, Mars Retrograde",
        "hour gt 5: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars",
        "not hour gt 5: Sun Enters Aries",
        "hour neq 5: Equinox Watch, Long Watch, Mars Retrograde, Moon Conjunct Mars",
        "not hour neq 5: Sun Enters Aries",
        "duration-minutes gte 90: Equinox Watch, Long Watch, Mars Retrograde",
        "not duration-minutes gte 90: Moon Conjunct Mars, Sun Enters Aries",
        "duration-minutes not_between 1,200: Long Watch, Moon Conjunct Mars, Sun Enters Aries",
        "not duration-minutes not_between 1,200: Equinox Watch, Mars Retrograde",
        "date not_between 2026-03-10,2026-03-20: Long Watch, Mars Retrograde",
        "not date not_between 2026-03-10,2026-03-20: Equinox Watch, Moon Conjunct Mars, Sun Enters Aries",
        "text contains MARS: Mars Retrograde, Moon Conjunct Mars",
        "not text contains MARS: Equinox Watch, Long Watch, Sun Enters Aries",
        "text not_contains watch: Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "not text not_contains watch: Equinox Watch, Long Watch",
        "end_weekday is_none_of weekday_2: Equinox Watch, Long Watch, Mars Retrograde, Sun Enters Aries",
        "not end_weekday is_none_of weekday_2: Moon Conjunct Mars",
        "tag:harmonic eq 6: Equinox Watch",
        "not tag:harmonic eq 6: Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "tag:harmonic neq 6: Long Watch, Mars Retrograde, Moon Conjunct Mars, Sun Enters Aries",
        "not tag:harmonic neq 6: Equinox Watch",
        "tag:harmonic between 2,6: Equinox Watch, Moon Conjunct Mars",
        "not tag:harmonic between 2,6: Long Watch, Mars Retrograde, Sun Enters Aries",
        "tag:harmonic is_any_of harmonic: Equinox Watch, Moon Conjunct Mars, Sun Enters Aries",
        "not tag:harmonic is_any_of harmonic: Long Watch, Mars Retrograde",
      ]
    `);
  });

  // Last: it adds an event, which the snapshots above do not expect.
  it("answers a queried window as without its bound on the tag links", async () => {
    expect.hasAssertions();

    const { database } = application;
    await insertCalendarEvent(database, {
      end: "2026-03-15T00:00:00.000Z",
      name: "Ancient Watch",
      start: "2019-01-01T00:00:00.000Z",
      tags: [aries],
    });
    await ingestAnalyticalData(database);

    const events = database.module.get(EventsService, { strict: false });
    const compiler = database.module.get(EventsQueryService, { strict: false });
    const filtering = database.module.get(FilteringService, { strict: false });
    const dates = ["2026-03-10", "2026-03-20"] as const;
    const within = rule("date", "between", [...dates]);

    /** The names a filter keeps in the window. */
    const answer = async (input: EventFilterGroupInput): Promise<string[]> => {
      const { filter } = filtering.read(input);
      const parameters: unknown[] = [];
      const matched = compiler.match({ dates, filter, index }, parameters);
      const rows = await events.query<{ name: string }>(
        { parameters, sql: matched.sql },
        null,
      );

      expect(matched.sql).toContain("select min(b.start)");

      return rows.map(({ name }) => name).toSorted();
    };

    const filters: EventFilterGroupInput[] = [
      group([rule("", "is_any_of", [keys.aries, keys.planet])]),
      group([rule("", "is_none_of", [keys.aries, keys.planet])]),
      group([rule("", "is_any_of", [keys.aries], true)]),
      group([rule("", "is_any_of", [keys.sign, "nobody", "hour_16"])]),
      group([rule(`tag:${keys.harmonic}`, "eq", ["6"])]),
      group([rule("", "is_any_of", [keys.planet])], "or", [
        group([
          rule("", "is_any_of", [keys.aries]),
          rule("", "is_none_of", [keys.sign, "during_month_2026_04"]),
        ]),
      ]),
    ];

    for (const input of filters) {
      const unbounded = await keep(group([within], "and", [input]));

      await expect(answer(input)).resolves.toStrictEqual(unbounded.names);
    }

    await expect(answer(filters[0] ?? group([]))).resolves.toContain(
      "Ancient Watch",
    );

    const all = compiler.match(
      { dates: null, filter: filtering.read(filters[0]).filter, index },
      [],
    );

    expect(all.sql).not.toContain("select min(b.start)");
  });
});
