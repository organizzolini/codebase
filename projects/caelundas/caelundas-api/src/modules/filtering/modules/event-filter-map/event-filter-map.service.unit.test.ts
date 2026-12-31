import { describe, expect, it } from "vitest";

import {
  QuerySqlEntityService,
  QuerySqlFilteringService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../testing/attributes/attribute-index";
import { EventFilterTimeKeysService } from "../event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";
import { EventsBinder } from "../events-binder/events-binder.entities";

import { EventFilterMapService } from "./event-filter-map.service";

import type { QuerySqlOperator } from "@codebase/persistence";

const PROVIDERS = [
  EventFilterTimeKeysService,
  EventFilterValuesService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
];

const querySqlFilteringService = new QuerySqlFilteringService(
  new QuerySqlEntityService(),
);
const values = new EventFilterValuesService();
const service = new EventFilterMapService(
  new EventFilterTimeKeysService(values),
  values,
  querySqlFilteringService,
);

const ATTRIBUTES = [
  {
    children: [{ id: "id-mars", key: "body-mars", name: "Mars" }],
    id: "id-body",
    key: "body",
    name: "Body",
  },
  {
    children: [
      { id: "id-2", key: "harmonic-2", name: "Harmonic 2" },
      { id: "id-6", key: "harmonic-6", name: "Harmonic 6" },
    ],
    id: "id-harmonic",
    key: "harmonic",
    name: "Harmonic",
  },
  { id: "id-lonely", key: "lonely", name: "Lonely" },
  {
    children: [{ id: "id-hours", key: "duration-hours", name: "Hours" }],
    id: "id-duration",
    key: "duration",
    name: "Duration",
  },
];

/** A condition as SQL, with the values it and its links bind. */
async function compile(
  field: string,
  operator: QuerySqlOperator,
  ...operands: string[]
): Promise<{ parameters: readonly unknown[]; sql: string }> {
  const binder = new EventsBinder(null);
  const index = await createAttributeIndex(ATTRIBUTES);
  const sql = await querySqlFilteringService.compileFilter(
    { condition: { field, operator, values: operands } },
    service.mapOf(index, binder),
    binder,
  );

  binder.joins("e.id");

  return { parameters: binder.parameters, sql };
}

describe(EventFilterMapService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventFilterMapService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(EventFilterMapService);
  });

  it.each<[string, QuerySqlOperator, string[], string[]]>([
    ["body", "is", ["body-mars"], ["id-mars"]],
    ["body", "all-of", ["body-mars", "body"], ["id-mars", "id-body"]],
    ["body", "any", [], ["id-body", "id-mars"]],
    ["body-mars", "is", ["body-mars"], ["id-mars"]],
    ["harmonic", "is", ["6"], ["id-6"]],
    ["harmonic", "at-least", ["3"], ["id-6"]],
    ["harmonic", "between", ["", "6"], ["id-2", "id-6"]],
    ["harmonic", "is", ["harmonic-2"], ["id-2"]],
    ["duration", "is", ["duration-hours"], ["id-hours"]],
    ["lonely", "is", ["lonely"], ["id-lonely"]],
  ])(
    "finds %s %s %j by its links",
    async (field, operator, operands, linked) => {
      expect.hasAssertions();

      const { parameters, sql } = await compile(field, operator, ...operands);

      expect(sql).toContain(`(held_1."bits_0" & 1) <> 0`);
      expect(parameters).toStrictEqual(linked);
    },
  );

  it("finds none for a key that names no attribute, or number that none has", async () => {
    expect.hasAssertions();

    await expect(compile("body", "is", "nobody")).resolves.toMatchObject({
      sql: "coalesce((false), false)",
    });
    await expect(compile("harmonic", "is", "7")).resolves.toMatchObject({
      sql: "coalesce(false, false)",
    });
  });

  it("compares no numbers for an attribute whose values have none", async () => {
    expect.hasAssertions();

    await expect(compile("body", "is", "6")).resolves.toMatchObject({
      sql: "coalesce((false), false)",
    });
    await expect(compile("body", "at-least", "6")).rejects.toThrow(
      "at-least does not apply to body.",
    );
  });

  it("asks `any` for a value but none of those named", async () => {
    expect.hasAssertions();

    const { sql } = await compile("body", "any", "body-mars");

    expect(sql).toContain(` and not coalesce((held_1."bits_0" & 2) <> 0`);
    await expect(compile("body", "any", "harmonic-2")).rejects.toThrow(
      "harmonic-2 is not a value of body.",
    );
  });

  it.each<[string, QuerySqlOperator, string[], string, string[]]>([
    [
      "date",
      "between",
      ["", "2026-03-09"],
      "e.start_local_day <= $2::text::date",
      ["0001-01-01", "2026-03-09"],
    ],
    [
      "hour",
      "is",
      ["5", "16"],
      "e.start_local_hour = $1::text::double precision",
      ["5", "16"],
    ],
    [
      "hour",
      "between",
      ["4", ""],
      "e.start_local_hour >= $1::text::double precision",
      ["4"],
    ],
    // An hour is a number like any other: past a day's it matches nothing.
    [
      "hour",
      "between",
      ["9", "24"],
      "e.start_local_hour <= $2::text::double precision",
      ["9", "24"],
    ],
    [
      "hour",
      "between",
      ["-1", "1.5"],
      "e.start_local_hour >= $1::text::double precision",
      ["-1", "1.5"],
    ],
    [
      "hour",
      "between",
      ["", "-1"],
      "e.start_local_hour <= $1::text::double precision",
      ["-1"],
    ],
    ["hour", "is", ["hour-05"], "e.start_local_hour = $1::text::bigint", ["5"]],
    ["weekday", "is", ["4"], "from e.start_local_day) = $1", ["4"]],
    ["weekday", "is", ["weekday-4"], "from e.start_local_day) = $1", ["4"]],
    ["weekday", "any", [], "coalesce(true, false)", []],
    ["weekday", "any", ["4"], "coalesce(not (extract(", ["4"]],
    [
      "end-hour",
      "is",
      ["end-hour-05"],
      'timezone(e.timezone, e."end"))',
      ["5"],
    ],
    ["end-weekday", "is", ["end-weekday-2"], "from e.end_local_day)", ["2"]],
    [
      "month",
      "is",
      ["month-2026-03"],
      "e.start_local_day between",
      ["2026-03-01", "2026-03-31"],
    ],
    ["month", "is", ["month"], "(true)", []],
    ["month", "is", ["other"], "isfinite(e.start_local_day) is not true", []],
    ["end-hour", "is", ["other"], "isfinite(e.end_local_day) is not true", []],
    [
      "month",
      "is",
      ["other", "month-2026-03"],
      "(isfinite(e.start_local_day) is not true or ((e.start_local_day between $1",
      ["2026-03-01", "2026-03-31"],
    ],
    [
      "month",
      "is",
      ["month-2026-03", "other"],
      "(isfinite(e.start_local_day) is not true or ((e.start_local_day between $1",
      ["2026-03-01", "2026-03-31"],
    ],
    ["weekday", "is", ["other", "4"], "is not true or (extract(", ["4"]],
    ["duration", "is", ["90"], "'infinity'::double precision) = $1", ["90"]],
    [
      "duration",
      "greater-than",
      ["90"],
      "'infinity'::double precision) > $1",
      ["90"],
    ],
    ["text", "contains", ["MARS"], "strpos(lower(e.note), $1::text)", ["mars"]],
  ])(
    "compiles %s %s %j over the event",
    async (field, operator, operands, part, bound) => {
      expect.hasAssertions();

      const { parameters, sql } = await compile(field, operator, ...operands);

      expect(sql).toContain(part);
      expect(parameters).toStrictEqual(bound);
    },
  );

  it.each<[string, QuerySqlOperator, string[], string]>([
    ["nobody", "is", ["x"], 'Unknown attribute "nobody".'],
    ["body", "contains", ["x"], "contains does not apply to body."],
    ["date", "is", ["2026-03-02"], 'A filter on "date" does not take "is".'],
    [
      "date",
      "between",
      ["2026-03-09", "2026-02-30"],
      "it takes two YYYY-MM-DD days in order",
    ],
    ["hour", "between", ["9", "4"], "it takes two numbers in order"],
    ["hour", "between", ["soon", "4"], "soon is not a number."],
    ["hour", "contains", ["4"], "contains does not apply to hour."],
    ["hour", "any", [], 'A filter on "hour" does not take "any".'],
    ["hour", "is", ["soon"], "it takes time keys"],
    ["weekday", "is", ["7"], "it takes weekdays from 0, Sunday, to 6"],
    ["weekday", "at-least", ["1"], 'does not take "at-least"'],
    ["month", "contains", ["x"], 'does not take "contains"'],
    ["month", "is", ["body-mars"], "it takes time keys"],
    ["duration", "between", ["2026-03-01", ""], "2026-03-01 is not a number."],
    ["text", "is", ["x"], 'A filter on "text" does not take "is".'],
    ["text", "contains", [" "], "it takes one text that is not blank"],
  ])(
    "refuses %s %s %j, naming why",
    async (field, operator, operands, message) => {
      expect.hasAssertions();

      await expect(compile(field, operator, ...operands)).rejects.toThrow(
        message,
      );
    },
  );
});
