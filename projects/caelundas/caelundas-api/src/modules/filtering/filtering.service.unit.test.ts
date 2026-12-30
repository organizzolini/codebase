import { BadRequestException } from "@nestjs/common";
import { describe, expect, it } from "vitest";

import {
  QuerySqlEntityService,
  QuerySqlFilteringService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../testing/attributes/attribute-index";

import { FilteringService } from "./filtering.service";
import { EventFilterMapService } from "./modules/event-filter-map/event-filter-map.service";
import { EventFilterTimeKeysService } from "./modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "./modules/event-filter-values/event-filter-values.service";
import { EventsBinder } from "./modules/events-binder/events-binder.entities";

import type { QuerySqlNode, QuerySqlOperator } from "@codebase/persistence";

const PROVIDERS = [
  EventFilterMapService,
  EventFilterTimeKeysService,
  EventFilterValuesService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
];

const values = new EventFilterValuesService();
const timeKeys = new EventFilterTimeKeysService(values);
const querySqlFilteringService = new QuerySqlFilteringService(
  new QuerySqlEntityService(),
);
const service = new FilteringService(
  new EventFilterMapService(timeKeys, values, querySqlFilteringService),
  timeKeys,
  values,
  querySqlFilteringService,
);

/** One condition of a filter tree. */
function on(
  field: string,
  operator: QuerySqlOperator,
  ...operands: string[]
): QuerySqlNode {
  return { condition: { field, operator, values: operands } };
}

const MARCH = on("date", "between", "2026-03-02", "2026-03-09");
const APRIL = on("month", "is", "month-2026-04");

describe(FilteringService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(FilteringService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(FilteringService);
  });

  describe("readDates", () => {
    it.each<[string, QuerySqlNode]>([
      ["the whole filter", MARCH],
      ["a condition of the top and", { and: [APRIL, MARCH] }],
      ["one negated twice", { and: [{ not: { not: MARCH } }] }],
    ])("reads a date range that is %s", (_name, root) => {
      expect.hasAssertions();

      const days = ["2026-03-02", "2026-03-09"];

      expect(service.readDates(root)).toStrictEqual({
        dates: days,
        spanDates: days,
      });
    });

    it("reaches as far as the calendar does past an open end", () => {
      expect.hasAssertions();

      expect(
        service.readDates(on("date", "between", "", "2026-03-09")).dates,
      ).toStrictEqual(["0001-01-01", "2026-03-09"]);
      expect(
        service.readDates(on("date", "between", "2026-03-02", "")).dates,
      ).toStrictEqual(["2026-03-02", "9999-12-31"]);
    });

    it("bounds a read by top-level time keys, which span no days to measure", () => {
      expect.hasAssertions();

      expect(service.readDates({ and: [APRIL] })).toStrictEqual({
        dates: ["2026-04-01", "2026-04-30"],
        spanDates: null,
      });
    });

    it("covers the days of every path, and none once a path opens none", () => {
      expect.hasAssertions();

      const april = [{ field: "month", value: "month-2026-06" }];
      const march = [
        { field: "body", value: "body-mars" },
        { field: "month", value: "month-2026-03" },
      ];
      const days = ["2026-03-02", "2026-03-09"];

      expect(service.readDates(null, [april, march])).toStrictEqual({
        dates: ["2026-03-01", "2026-06-30"],
        spanDates: null,
      });
      expect(service.readDates(null, [april, []]).dates).toBeNull();
      // The filter's own bound every path.
      expect(service.readDates(APRIL, [april, []]).dates).toStrictEqual([
        "2026-04-01",
        "2026-04-30",
      ]);
      expect(service.readDates(MARCH, [april, []])).toStrictEqual({
        dates: days,
        spanDates: days,
      });
    });

    it.each<[string, null | QuerySqlNode]>([
      ["no filter", null],
      ["an or", { or: [MARCH, APRIL] }],
      ["a not", { not: MARCH }],
      ["a day no calendar has", on("date", "between", "2026-02-30", "")],
      ["another operator", on("date", "is", "2026-03-02")],
      ["another field", on("hour", "between", "1", "2")],
      ["a key spanning no days", on("body", "is", "month-2026-04", "body")],
    ])("reads none from %s", (_name, root) => {
      expect.hasAssertions();

      expect(service.readDates(root)).toStrictEqual({
        dates: null,
        spanDates: null,
      });
    });
  });

  describe("compile", () => {
    it("keeps every event for no filter", async () => {
      expect.hasAssertions();

      const index = await createAttributeIndex([]);

      await expect(
        service.compile({ filter: null }, index, new EventsBinder(null)),
      ).resolves.toStrictEqual({
        condition: "true and true",
        join: "",
        path: "0",
      });
    });

    it("refuses a node that filters nothing, as the reader's fault", async () => {
      expect.hasAssertions();

      const index = await createAttributeIndex([]);

      await expect(
        service.compile({ filter: {} }, index, new EventsBinder(null)),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
