import { beforeAll, describe, expect, it } from "vitest";

import { QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FractionService } from "./fraction.service";

describe(FractionService, () => {
  let service: FractionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(FractionService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FractionService);

    expect(instance).toBeInstanceOf(FractionService);
  });

  /** The fraction as `numerator/denominator`. */
  function atLeast(text: string, maximumDenominator: number): string {
    const { denominator, numerator } = service.smallestFractionAtLeast(text, {
      limit: 1000,
      maximumDenominator,
    });

    return `${numerator}/${denominator}`;
  }

  describe("smallestFractionAtLeast", () => {
    it.each([
      ["5", "5/1"],
      ["5.0000000000000000001", "6/1"],
      ["-2.5", "-2/1"],
      ["-0.5", "0/1"],
      ["1e-999999999", "1/1"],
      ["-1e-999999999", "0/1"],
      ["1e+21", "1000/1"],
      ["-1e+21", "-1000/1"],
      ["2.5e1", "25/1"],
    ])("rounds %s up to %s", (text, expected) => {
      expect.hasAssertions();

      expect(atLeast(text, 1)).toBe(expected);
    });

    it.each([
      ["2.5", "5/2"],
      ["1.1", "11/10"],
      ["0.1e1", "1/1"],
      ["1.33333333333333333333333333", "4/3"],
      ["1.33333333333333333333333334", "1333331/999998"],
    ])("finds the smallest fraction at least %s", (text, expected) => {
      expect.hasAssertions();

      expect(atLeast(text, 1_000_000)).toBe(expected);
    });

    it("agrees with trying every denominator", () => {
      expect.hasAssertions();

      const maximum = 12;
      for (let thousandths = -3000; thousandths <= 3000; thousandths += 7) {
        let best = Number.POSITIVE_INFINITY;
        for (let denominator = 1; denominator <= maximum; denominator += 1) {
          const numerator = Math.ceil((thousandths * denominator) / 1000);
          best = Math.min(best, numerator / denominator);
        }
        const found = service.smallestFractionAtLeast(
          String(thousandths / 1000),
          {
            limit: 1000,
            maximumDenominator: maximum,
          },
        );

        // Adding zero turns -0 into 0.
        expect(found.numerator / found.denominator + 0).toBe(best + 0);
      }
    });

    it.each([
      ["0e+300000000", "0/1"],
      ["0.000e300000000", "0/1"],
      ["-0e300000000", "0/1"],
      [`${"1".repeat(2000)}e-2000`, "1/9"],
      [`-${"1".repeat(2000)}e-999999999`, "0/1"],
      [`0.${"0".repeat(2000)}1e-999999999`, "1/1000000"],
    ])("answers %s at once", (text, expected) => {
      expect.hasAssertions();

      const started = performance.now();

      expect(atLeast(text, 1_000_000)).toBe(expected);
      expect(performance.now() - started).toBeLessThan(1000);
    });
  });

  describe("largestFractionAtMost", () => {
    it.each([
      ["5", 1, "5/1"],
      ["4.9999999999999999999", 1, "4/1"],
      ["2.5", 1, "2/1"],
      ["-2.5", 1, "-3/1"],
      ["0", 1, "0/1"],
      ["1e+21", 1, "1000/1"],
      ["-1e+21", 1, "-1000/1"],
      ["1e-999999999", 1, "0/1"],
      ["1.33333333333333333333333334", 1_000_000, "4/3"],
      ["1.33333333333333333333333333", 1_000_000, "1333333/1000000"],
    ])("rounds %s down", (text, maximumDenominator, expected) => {
      expect.hasAssertions();

      const { denominator, numerator } = service.largestFractionAtMost(text, {
        limit: 1000,
        maximumDenominator,
      });

      expect(`${numerator}/${denominator}`).toBe(expected);
    });
  });

  describe("rangeSql", () => {
    it("compares abundancy as its integers, an end left out", () => {
      const binder = new QuerySqlBinder();
      const ratio = `n."abundancy_numerator" * $2::text::bigint >= `;

      expect(
        service.rangeSql(
          "abundancy",
          {
            end: "3.5",
            isEndIncluded: false,
            isStartIncluded: true,
            start: "2.5",
          },
          binder,
        ),
      ).toBe(
        `(${ratio}$1::text::bigint * n."abundancy_denominator" and not (${ratio}$3::text::bigint * n."abundancy_denominator"))`,
      );
      expect(binder.parameters).toStrictEqual([5, 2, 7]);
    });

    it("leaves an excluded start out", () => {
      expect(
        service.rangeSql(
          "divisor_count",
          { end: "", isEndIncluded: true, isStartIncluded: false, start: "4" },
          new QuerySqlBinder(),
        ),
      ).toBe(`(not (n."divisor_count" <= $1::text::bigint))`);
    });

    it("includes an end and leaves an empty side open", () => {
      const binder = new QuerySqlBinder();

      expect(
        service.rangeSql(
          "divisor_count",
          { end: "4", isEndIncluded: true, isStartIncluded: true, start: "" },
          binder,
        ),
      ).toBe(`(n."divisor_count" <= $1::text::bigint)`);
    });
  });
});
