import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";

import { IsClosedLoopAttributeModule } from "./is-closed-loop-attribute.module";
import { IsSingleArcAttributeService } from "./is-single-arc-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsSingleArcAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsSingleArcAttributeService, {
      mocks: [
        BettiNumber0CountAttributeService,
        BettiNumber1CountAttributeService,
        CompoundUtilitiesService,
        FreeEndCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsSingleArcAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsSingleArcAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, MatrixModule, IsClosedLoopAttributeModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsSingleArcAttributeService);
    });

    it.each([
      { code: "01x02y48", expected: true, shape: "a single vertical bar" },
      { code: "02x02y44a9", expected: true, shape: "a U shape" },
      { code: "02x03y56cca9", expected: false, shape: "a closed loop" },
      { code: "02x03y44ad29", expected: false, shape: "a fork" },
      { code: "02x02y1221", expected: false, shape: "two parallel strands" },
    ])("reports $expected for $shape", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const context: AttributeContext = {
      code: { columns: 1, digits: "0", repeats: 1, rows: 1 },
      columns: 1,
      matrix: [[{ east: false, north: false, south: false, west: false }]],
      rows: 1,
    };
    const arc = {
      bettiNumber0Count: 1,
      bettiNumber1Count: 0,
      crossCount: 0,
      forkCount: 0,
      freeEndCount: 2,
    };
    const counts = { ...arc };
    let service: IsSingleArcAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsSingleArcAttributeService, {
        providers: [
          CompoundUtilitiesService,
          {
            provide: BettiNumber0CountAttributeService,
            useValue: { compute: (): number => counts.bettiNumber0Count },
          },
          {
            provide: BettiNumber1CountAttributeService,
            useValue: { compute: (): number => counts.bettiNumber1Count },
          },
          {
            provide: CrossCountAttributeService,
            useValue: { compute: (): number => counts.crossCount },
          },
          {
            provide: ForkCountAttributeService,
            useValue: { compute: (): number => counts.forkCount },
          },
          {
            provide: FreeEndCountAttributeService,
            useValue: { compute: (): number => counts.freeEndCount },
          },
        ],
      });

      service = built.instance;
    });

    beforeEach(() => {
      Object.assign(counts, arc);
    });

    it.each([
      { change: {}, expected: true, reason: "one junction-free open arc" },
      {
        change: { bettiNumber0Count: 2 },
        expected: false,
        reason: "two components",
      },
      { change: { bettiNumber1Count: 1 }, expected: false, reason: "a cycle" },
      {
        change: { freeEndCount: 3 },
        expected: false,
        reason: "three free ends",
      },
      { change: { forkCount: 1 }, expected: false, reason: "a fork" },
      { change: { crossCount: 1 }, expected: false, reason: "a cross" },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(counts, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
