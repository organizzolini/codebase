import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsForkAttributeService } from "./is-fork-attribute.service";
import { IsCombAttributeService } from "./modules/is-arcade-attribute/is-comb-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsForkAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsForkAttributeService, {
      mocks: [
        BettiNumber0CountAttributeService,
        BettiNumber1CountAttributeService,
        CrossCountAttributeService,
        DotCountAttributeService,
        ForkCountAttributeService,
        FreeEndCountAttributeService,
        IsCombAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsForkAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsForkAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsForkAttributeService);
    });

    it.each([
      { code: "02x03y44ad29", expected: true },
      { code: "02x03y44ad1a", expected: true },
      { code: "02x04y44ad4ca9", expected: true },
      { code: "03x03y444edc8a9", expected: false },
      { code: "01x02y4b", expected: false },
      { code: "01x02y48", expected: false },
    ])("reports $expected for $code", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const context: AttributeContext = {
      code: { columns: 1, digits: "0", repeats: 1, rows: 1 },
      columns: 1,
      matrix: [],
      rows: 1,
    };
    const base = {
      bettiNumber0Count: 1,
      bettiNumber1Count: 0,
      crossCount: 0,
      dotCount: 0,
      forkCount: 1,
      freeEndCount: 3,
      isComb: false,
    };
    const values = { ...base };
    let service: IsForkAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsForkAttributeService, {
        providers: [
          {
            provide: BettiNumber0CountAttributeService,
            useValue: { compute: (): number => values.bettiNumber0Count },
          },
          {
            provide: BettiNumber1CountAttributeService,
            useValue: { compute: (): number => values.bettiNumber1Count },
          },
          {
            provide: CrossCountAttributeService,
            useValue: { compute: (): number => values.crossCount },
          },
          {
            provide: DotCountAttributeService,
            useValue: { compute: (): number => values.dotCount },
          },
          {
            provide: ForkCountAttributeService,
            useValue: { compute: (): number => values.forkCount },
          },
          {
            provide: FreeEndCountAttributeService,
            useValue: { compute: (): number => values.freeEndCount },
          },
          {
            provide: IsCombAttributeService,
            useValue: { compute: (): boolean => values.isComb },
          },
        ],
      });

      service = built.instance;
    });

    beforeEach(() => {
      Object.assign(values, base);
    });

    it.each([
      {
        change: {},
        expected: true,
        reason: "one connected acyclic fork with three free ends",
      },
      {
        change: { bettiNumber0Count: 2 },
        expected: false,
        reason: "two components",
      },
      { change: { bettiNumber1Count: 1 }, expected: false, reason: "a cycle" },
      { change: { forkCount: 2 }, expected: false, reason: "two forks" },
      { change: { forkCount: 0 }, expected: false, reason: "no fork" },
      { change: { crossCount: 1 }, expected: false, reason: "a cross" },
      { change: { freeEndCount: 2 }, expected: false, reason: "two free ends" },
      { change: { dotCount: 1 }, expected: false, reason: "a bare dot" },
      { change: { isComb: true }, expected: false, reason: "a comb" },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
