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

  it("says whether a calendar has every day", () => {
    expect.hasAssertions();

    expect(values.areCalendarDays(["2026-03-01", "9999-12-31"])).toBe(true);
    expect(values.areCalendarDays(["2026-03-01", "soon"])).toBe(false);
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
});
