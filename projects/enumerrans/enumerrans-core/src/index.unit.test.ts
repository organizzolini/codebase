import { describe, expect, it } from "vitest";

import {
  aliquotSum,
  classify,
  ClassifyService,
  createRangeContext,
  divisors,
  DivisorsService,
} from "./index";

describe("enumerrans-core through its index", () => {
  it("builds the divisor and classify services without a Nest container", () => {
    expect(new DivisorsService()).toBeInstanceOf(DivisorsService);
    expect(new ClassifyService()).toBeInstanceOf(ClassifyService);
  });

  it("lists the divisors of 12 as 1, 2, 3, 4, 6 and 12", () => {
    expect(divisors(12n)).toStrictEqual([1n, 2n, 3n, 4n, 6n, 12n]);
  });

  it("sums the proper divisors of 220 to 284", () => {
    expect(aliquotSum(220n)).toBe(284n);
  });

  it("tags 12 as abundant, sublime and highly composite", () => {
    const tags = classify(12n, createRangeContext(12));

    expect(tags).toContain("abundant");
    expect(tags).toContain("sublime");
    expect(tags).toContain("highly-composite");
  });
});
