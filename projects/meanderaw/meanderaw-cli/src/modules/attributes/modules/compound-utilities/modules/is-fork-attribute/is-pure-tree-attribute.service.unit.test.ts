import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsPureTreeAttributeService } from "./is-pure-tree-attribute.service";
import { IsArcadeAttributeService } from "./modules/is-arcade-attribute/is-arcade-attribute.service";
import { IsCombAttributeService } from "./modules/is-arcade-attribute/is-comb-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsPureTreeAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsPureTreeAttributeService, {
      mocks: [
        BettiNumber0CountAttributeService,
        BettiNumber1CountAttributeService,
        CrossCountAttributeService,
        DotCountAttributeService,
        ForkCountAttributeService,
        IsArcadeAttributeService,
        IsCombAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsPureTreeAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsPureTreeAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsPureTreeAttributeService);
    });

    it.each([
      { code: "02x05y255ec8e192", expected: true },
      { code: "02x05y44ad5ad2a1", expected: true },
      { code: "02x05y658c2d1e29", expected: true },
      { code: "03x03y444edc8a9", expected: false },
      { code: "02x03y44ed88", expected: false },
      { code: "02x04y44ad6d88", expected: false },
      { code: "02x03y44ad29", expected: false },
      { code: "03x03y0654ccb9a", expected: false },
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
      forkCount: 2,
      isArcade: false,
      isComb: false,
    };
    const values = { ...base };
    let service: IsPureTreeAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsPureTreeAttributeService, {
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
            provide: IsArcadeAttributeService,
            useValue: { compute: (): boolean => values.isArcade },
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
        reason: "one connected acyclic tree with two forks",
      },
      { change: { forkCount: 5 }, expected: true, reason: "five forks" },
      { change: { forkCount: 1 }, expected: false, reason: "a single fork" },
      {
        change: { bettiNumber0Count: 2 },
        expected: false,
        reason: "two components",
      },
      { change: { bettiNumber1Count: 1 }, expected: false, reason: "a cycle" },
      { change: { crossCount: 1 }, expected: false, reason: "a cross" },
      { change: { dotCount: 1 }, expected: false, reason: "a bare dot" },
      { change: { isComb: true }, expected: false, reason: "a comb" },
      { change: { isArcade: true }, expected: false, reason: "an arcade" },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
