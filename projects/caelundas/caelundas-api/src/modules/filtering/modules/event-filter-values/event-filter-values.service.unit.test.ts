import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EventFilterValuesService } from "./event-filter-values.service";

const values = new EventFilterValuesService();
const BOUNDS = { maximum: 23, minimum: 0 };

describe(EventFilterValuesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventFilterValuesService);

    expect(instance).toBeInstanceOf(EventFilterValuesService);
  });

  it("reads a real calendar day, or none", () => {
    expect.hasAssertions();

    expect(values.readDay("2024-02-29")).toBe("2024-02-29");
    expect(values.readDay("2026-02-29")).toBeNull();
    expect(values.readDay("2026-13-01")).toBeNull();
    expect(values.readDay("2026_03_01")).toBeNull();
    expect(values.readDay("soon")).toBeNull();
  });

  it("reads a range of days in order, or none", () => {
    expect.hasAssertions();

    expect(values.readDateRange(["2026-03-01", "2026-03-02"])).toStrictEqual([
      "2026-03-01",
      "2026-03-02",
    ]);
    expect(values.readDateRange(["2026-03-02", "2026-03-01"])).toBeNull();
    expect(values.readDateRange(["2026-03-01"])).toBeNull();
    expect(values.readDateRange(["2026-03-01", "soon"])).toBeNull();
  });

  it("reads a range of whole numbers in bounds and in order, or none", () => {
    expect.hasAssertions();

    expect(values.readIntegerRange(["1", "5"], BOUNDS)).toStrictEqual([1, 5]);
    expect(values.readIntegerRange(["5", "1"], BOUNDS)).toBeNull();
    expect(values.readIntegerRange(["1", "x"], BOUNDS)).toBeNull();
    expect(values.readIntegerRange(["1"], BOUNDS)).toBeNull();
    expect(values.readIntegerRange(["1", "30"], BOUNDS)).toBeNull();
  });

  it("reads distinct whole numbers in bounds, or none when one is not", () => {
    expect.hasAssertions();

    expect(values.readIntegers(["1", "1", " +3 "], BOUNDS)).toStrictEqual([
      1, 3,
    ]);
    expect(values.readIntegers(["1", "x"], BOUNDS)).toBeNull();
    expect(values.readIntegers(["1", "99"], BOUNDS)).toBeNull();
  });

  it("reads a range of numbers, or none", () => {
    expect.hasAssertions();

    expect(values.readNumberRange(["1.5", "2e1"])).toStrictEqual([1.5, 20]);
    expect(values.readNumberRange(["3", "1"])).toBeNull();
    expect(values.readNumberRange(["1"])).toBeNull();
    expect(values.readNumberRange(["x", "1"])).toBeNull();
    expect(values.readNumberRange(["1", "x"])).toBeNull();
  });

  it("reads one number, or none, and the distinct texts", () => {
    expect.hasAssertions();

    expect(values.readSingleNumber(["4"])).toStrictEqual([4]);
    expect(values.readSingleNumber([])).toBeNull();
    expect(values.readSingleNumber(["4", "5"])).toBeNull();
    expect(values.readSingleNumber(["four"])).toBeNull();
    expect(values.readTexts(["a", "", "a", "b"])).toStrictEqual(["a", "b"]);
  });
});
