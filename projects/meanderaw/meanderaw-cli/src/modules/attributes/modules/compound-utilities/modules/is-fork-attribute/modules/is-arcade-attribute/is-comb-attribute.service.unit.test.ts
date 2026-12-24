import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { BettiNumber0CountAttributeService } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { TotalTurnCountAttributeService } from "../../../../../path-utilities/modules/inflection-count-attribute/total-turn-count-attribute.service";
import { CrossCountAttributeService } from "../../../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { PatternAttributesModule } from "../../../strand-utilities/pattern-attributes.module";

import { IsCombAttributeService } from "./is-comb-attribute.service";

import type { AttributeContext } from "../../../../../../attributes.types";

describe(IsCombAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsCombAttributeService, {
      mocks: [
        BettiNumber0CountAttributeService,
        BettiNumber1CountAttributeService,
        CrossCountAttributeService,
        ForkCountAttributeService,
        TotalTurnCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsCombAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsCombAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsCombAttributeService);
    });

    it.each([
      { code: "02x05y252d2d2d29", expected: true, shape: "a four-tooth comb" },
      { code: "02x05y61e1e1e1a1", expected: true, shape: "a mirrored comb" },
      {
        code: "02x06y252d2d2d2d29",
        expected: true,
        shape: "a five-tooth comb",
      },
      { code: "01x02y4b", expected: false, shape: "a single fork" },
      { code: "01x09y337b37b33", expected: false, shape: "a crossed grid" },
      {
        code: "02x06y213356a93321",
        expected: false,
        shape: "a looped meander",
      },
    ])("reports $expected for $shape ($code)", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const context: AttributeContext = {
      code: { columns: 3, digits: "000000", repeats: 1, rows: 2 },
      columns: 3,
      matrix: [],
      rows: 2,
    };
    const base = {
      bettiNumber0Count: 1,
      bettiNumber1Count: 0,
      crossCount: 0,
      forkCount: 2,
      totalTurnCount: 2,
    };
    const values = { ...base };
    let service: IsCombAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsCombAttributeService, {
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
            provide: ForkCountAttributeService,
            useValue: { compute: (): number => values.forkCount },
          },
          {
            provide: TotalTurnCountAttributeService,
            useValue: { compute: (): number => values.totalTurnCount },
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
        reason: "one acyclic tree with two forks and two turns",
      },
      { change: { forkCount: 5 }, expected: true, reason: "many forks" },
      { change: { totalTurnCount: 0 }, expected: true, reason: "no turns" },
      {
        change: { bettiNumber0Count: 0 },
        expected: false,
        reason: "no component",
      },
      {
        change: { bettiNumber0Count: 2 },
        expected: false,
        reason: "two components",
      },
      { change: { bettiNumber1Count: 1 }, expected: false, reason: "a cycle" },
      { change: { crossCount: 1 }, expected: false, reason: "a cross" },
      { change: { forkCount: 1 }, expected: false, reason: "a single fork" },
      { change: { totalTurnCount: 3 }, expected: false, reason: "three turns" },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
