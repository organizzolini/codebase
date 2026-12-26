import { BadRequestException } from "@nestjs/common";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../testing/attributes/attribute-index";
import { EventFilterTimeKeysService } from "../event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import { DURATION_SQL, toMinutesSql } from "./event-filter-sql.constants";
import { EventFilterSqlService } from "./event-filter-sql.service";
import { EventFilterConditionsService } from "./modules/event-filter-conditions/event-filter-conditions.service";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { EventFilterGroup, EventFilterRule } from "../../filtering.types";

const values = new EventFilterValuesService();
const service = new EventFilterSqlService(
  new EventFilterNumbersService(values),
  new EventFilterTimeKeysService(values),
  values,
  new EventFilterConditionsService(),
);

const ROOT = "0199b1a0-0000-7000-8000-000000000001";
const HARMONIC_6 = "0199b1a0-0000-7000-8000-000000000002";
const HARMONIC_12 = "0199b1a0-0000-7000-8000-000000000003";

const INDEX: Promise<AttributeIndex> = createAttributeIndex([
  {
    children: [
      { id: HARMONIC_6, key: "series_harmonic-6", name: "Harmonic 6" },
      { id: HARMONIC_12, key: "series_harmonic-12", name: "Harmonic 12" },
    ],
    id: ROOT,
    key: "series",
    name: "Series",
  },
]);

/** A date window, as `match` words it. */
const WINDOW = "b.end_local_day >= $1::date and b.start_local_day <= $2::date";

/** The attribute links every attribute rule reads. */
const LINKS =
  "e.id in (select l.calendar_event_id from calendar_event_attributes l join attribute_trees t on t.descendant_id = l.attribute_id where";

/** The attribute test of a rule, given its attributes' placeholders. */
const attributed = (...placeholders: string[]): string => {
  const picked = placeholders
    .map((placeholder) => `t.ancestor_id = ${placeholder}`)
    .join(" or ");

  return `${LINKS} ${placeholders.length === 1 ? picked : `(${picked})`})`;
};

/** The condition and parameters a filter compiles to. */
async function compile(
  filter: EventFilterGroup | null,
  window?: string,
  parameters: unknown[] = [],
): Promise<{ parameters: unknown[]; sql: null | string }> {
  const sql = service.compile(
    filter,
    { index: await INDEX, ...(window !== undefined && { window }) },
    parameters,
  );

  return { parameters, sql };
}

/** A filter of one rule group. */
function filterOf(
  rules: EventFilterRule[],
  combinator: "and" | "or" = "and",
  groups: EventFilterGroup[] = [],
): EventFilterGroup {
  return { combinator, groups, rules };
}

/** One rule, not negated. */
function ruleOf(
  path: string,
  operator: string,
  ruleValues: string[],
  negated = false,
): EventFilterRule {
  return { negated, operator, path: path.split("."), values: ruleValues };
}

describe(EventFilterSqlService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventFilterSqlService, {
      providers: [
        EventFilterNumbersService,
        EventFilterTimeKeysService,
        EventFilterValuesService,
        EventFilterConditionsService,
      ],
    });

    expect(instance).toBeInstanceOf(EventFilterSqlService);
  });

  it("compiles none for no filter or an empty group", async () => {
    expect.hasAssertions();

    await expect(compile(null)).resolves.toStrictEqual({
      parameters: [],
      sql: null,
    });
    await expect(
      compile(filterOf([], "and", [filterOf([])])),
    ).resolves.toStrictEqual({
      parameters: [],
      sql: null,
    });
  });

  it("joins event attributes to attribute trees for an attribute rule", async () => {
    expect.hasAssertions();

    await expect(
      compile(filterOf([ruleOf("", "is_any_of", ["series", "nobody"])])),
    ).resolves.toStrictEqual({
      parameters: [ROOT],
      sql: attributed("$1::uuid"),
    });
  });

  it("keeps a rule of only unknown attributes false, and true under none of", async () => {
    expect.hasAssertions();

    await expect(
      compile(
        filterOf([
          ruleOf("", "is_any_of", ["nobody", "no_one"]),
          ruleOf("", "is_none_of", ["nobody"]),
        ]),
        WINDOW,
      ),
    ).resolves.toStrictEqual({
      parameters: [],
      sql: "(false and (false) is not true)",
    });
  });

  it("bounds the attribute links by the start of the events in the window", async () => {
    expect.hasAssertions();

    const bounded = (placeholder: string): string =>
      `${LINKS} l.start >= (select min(b.start) from calendar_events b where ${WINDOW}) and l.start <= (select max(b.start) from calendar_events b where ${WINDOW}) and t.ancestor_id = ${placeholder})`;

    await expect(
      compile(
        filterOf([ruleOf("", "is_any_of", ["series"])], "or", [
          filterOf([ruleOf("attribute:series", "gt", ["6"])]),
        ]),
        WINDOW,
        ["2026-01-01", "2026-12-31"],
      ),
    ).resolves.toStrictEqual({
      parameters: ["2026-01-01", "2026-12-31", ROOT, HARMONIC_12],
      sql: `(${bounded("$3::uuid")} or ${bounded("$4::uuid")})`,
    });
  });

  it("reads the attribute links once for all the attributes of a rule", async () => {
    expect.hasAssertions();

    await expect(
      compile(
        filterOf([
          ruleOf("", "is_any_of", [
            "series_harmonic-6",
            "weekday_1",
            "nobody",
            "series_harmonic-12",
          ]),
        ]),
      ),
    ).resolves.toStrictEqual({
      parameters: [HARMONIC_6, HARMONIC_12, 1],
      sql: `(${attributed("$1::uuid", "$2::uuid")} or extract(dow from e.start_local_day) = $3::integer)`,
    });
  });

  it("ands the unions of separate facets, negating a whole union", async () => {
    expect.hasAssertions();

    await expect(
      compile(
        filterOf([
          ruleOf("", "is_any_of", ["series_harmonic-6", "series"]),
          ruleOf("", "is_none_of", ["series_harmonic-12", "series"]),
        ]),
      ),
    ).resolves.toStrictEqual({
      parameters: [HARMONIC_6, ROOT, HARMONIC_12, ROOT],
      sql: `(${attributed("$1::uuid", "$2::uuid")} and (${attributed("$3::uuid", "$4::uuid")}) is not true)`,
    });
  });

  it("joins nested groups under their combinators, negating as asked", async () => {
    expect.hasAssertions();

    const { parameters, sql } = await compile(
      filterOf([ruleOf("", "is_any_of", ["series"], true)], "or", [
        filterOf([ruleOf("date", "between", ["2026-01-01", "2026-12-31"])]),
      ]),
    );

    expect(sql).toBe(
      `((${attributed("$1::uuid")}) is not true or (e.end_local_day >= $2::date and e.start_local_day <= $3::date))`,
    );
    expect(parameters).toStrictEqual([ROOT, "2026-01-01", "2026-12-31"]);
  });

  it("compares days as text, so an impossible day compiles", async () => {
    expect.hasAssertions();

    await expect(
      compile(
        filterOf([ruleOf("date", "not_between", ["2026-02-30", "2026-13-01"])]),
      ),
    ).resolves.toStrictEqual({
      parameters: ["2026-02-30", "2026-13-01"],
      sql: "((e.end_local_day::text >= $1::text and e.start_local_day::text <= $2::text)) is not true",
    });
  });

  it("compiles a number rule on an attribute field to the attributes that meet it", async () => {
    expect.hasAssertions();

    await expect(
      compile(filterOf([ruleOf("attribute:series", "gt", ["6"])])),
    ).resolves.toStrictEqual({
      parameters: [HARMONIC_12],
      sql: attributed("$1::uuid"),
    });
    await expect(
      compile(filterOf([ruleOf("attribute:series", "lt", ["1"])])),
    ).resolves.toStrictEqual({
      parameters: [],
      sql: "false",
    });
  });

  it("compiles time keys against their event edge", async () => {
    expect.hasAssertions();

    await expect(
      compile(
        filterOf([
          ruleOf("", "is_any_of", ["end_century_2000"]),
          ruleOf("", "is_any_of", ["end_hour_05"]),
        ]),
      ),
    ).resolves.toStrictEqual({
      parameters: ["2000-01-01", "2099-12-31", 5],
      sql: '((e.end_local_day between $1::date and $2::date) and extract(hour from timezone(e.timezone, e."end")) = $3::integer)',
    });
  });

  it("compiles text, hour and duration rules", async () => {
    expect.hasAssertions();

    const { parameters, sql } = await compile(
      filterOf([
        ruleOf("text", "contains", ["Mars"]),
        ruleOf("hour", "between", ["1", "3"]),
        ruleOf("duration-minutes", "not_between", ["1", "2"]),
      ]),
    );

    expect(sql).toBe(
      `((strpos(lower(e.name), $1::text) > 0 or strpos(lower(e.note), $1::text) > 0) and (e.start_local_hour between $2::integer and $3::integer) and (${DURATION_SQL} between $4::double precision and $5::double precision) is not true)`,
    );
    expect(parameters).toStrictEqual(["mars", 1, 3, 1, 2]);
  });

  it.each([
    ["", "has_all_of", ["series"]],
    ["", "is_any_of", []],
    ["", "is_any_of", ["series", ""]],
    ["attribute:series", "has_any_of", ["series"]],
    ["attribute:series", "gt", ["soon"]],
    ["attribute:series", "between", ["6"]],
    ["month", "has_all_of", ["month_2026_03"]],
    ["month", "is_any_of", ["soon"]],
    ["month", "is_any_of", ["month_2026_03", "soon"]],
    ["duration-minutes", "is_any_of", ["1"]],
    ["duration-minutes", "gt", ["0x10"]],
    ["hour", "between", ["1"]],
    ["hour", "between", ["18", "24"]],
    ["hour", "between", ["1e1", "20"]],
    ["hour", "between", ["3", "1"]],
    ["hour", "contains", ["1"]],
    ["hour", "gt", ["soon"]],
    ["hour", "eq", ["1", "2"]],
    ["text", "contains", [" "]],
    ["text", "contains", ["a", "b"]],
    ["text", "eq", ["a"]],
    ["weekday", "is_any_of", ["9"]],
    ["weekday", "is_any_of", ["1", "9"]],
    ["weekday", "is_any_of", []],
    ["weekday", "between", ["1"]],
    ["date", "between", ["soon"]],
    ["date", "contains", ["2026-01-01", "2026-12-31"]],
    ["nothing", "is_any_of", ["series"]],
  ])("refuses %s %s %j, naming it", async (path, operator, ruleValues) => {
    expect.hasAssertions();

    const refused = compile(filterOf([ruleOf(path, operator, ruleValues)]));

    await expect(refused).rejects.toThrow(BadRequestException);
    await expect(refused).rejects.toThrow(
      `filter rule "${path} ${operator} ${JSON.stringify(ruleValues)}"`,
    );
  });

  it("reads each edge's epoch apart, and an open span as infinitely long", () => {
    expect.hasAssertions();

    expect(toMinutesSql("d")).toBe(
      'floor((extract(epoch from d."end") - extract(epoch from d.start)) / 60)',
    );
    expect(DURATION_SQL).toBe(
      `coalesce(${toMinutesSql("e")}, 'infinity'::double precision)`,
    );
  });

  it("keeps every event for a bare period", async () => {
    expect.hasAssertions();

    await expect(
      compile(filterOf([ruleOf("", "is_any_of", ["year"])])),
    ).resolves.toStrictEqual({
      parameters: [],
      sql: "true",
    });
  });
});
