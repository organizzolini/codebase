import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SievesService } from "./modules/sieves/sieves.service";

import { ClassifyService, DivisorsService } from "./index";

describe("enumerrans-core through its index", () => {
  let divisorsService: DivisorsService;
  let classifyService: ClassifyService;

  beforeAll(async () => {
    ({ instance: divisorsService } = await buildTestingModule(DivisorsService));
    ({ instance: classifyService } = await buildTestingModule(ClassifyService, {
      providers: [DivisorsService, SievesService],
    }));
  });

  it("builds the divisor and classify services", () => {
    expect(divisorsService).toBeInstanceOf(DivisorsService);
    expect(classifyService).toBeInstanceOf(ClassifyService);
  });

  it("lists the divisors of 12 as 1, 2, 3, 4, 6 and 12", () => {
    expect(divisorsService.divisors(12n)).toStrictEqual([
      1n,
      2n,
      3n,
      4n,
      6n,
      12n,
    ]);
  });

  it("sums the proper divisors of 220 to 284", () => {
    expect(divisorsService.divisorSum(220n) - 220n).toBe(284n);
  });

  it("tags 12 as abundant, sublime and highly composite", () => {
    const tags = classifyService.classify(
      12n,
      classifyService.createRangeContext(12),
    );

    expect(tags).toContain("abundant");
    expect(tags).toContain("sublime");
    expect(tags).toContain("highly-composite");
  });
});
