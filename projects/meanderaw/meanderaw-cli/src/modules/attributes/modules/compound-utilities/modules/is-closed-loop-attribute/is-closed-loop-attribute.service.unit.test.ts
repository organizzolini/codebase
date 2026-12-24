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
import { IsClosedLoopAttributeService } from "./is-closed-loop-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsClosedLoopAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      IsClosedLoopAttributeService,
      {
        mocks: [
          BettiNumber0CountAttributeService,
          BettiNumber1CountAttributeService,
          CompoundUtilitiesService,
          FreeEndCountAttributeService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(IsClosedLoopAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsClosedLoopAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, MatrixModule, IsClosedLoopAttributeModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsClosedLoopAttributeService);
    });

    it.each([
      { code: "02x03y56cca9", expected: true, shape: "an arcade loop" },
      { code: "02x02y65a9", expected: true, shape: "an O shape" },
      { code: "01x02y48", expected: false, shape: "an open bar" },
      { code: "02x02y77bb", expected: false, shape: "a mesh" },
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
    const loop = {
      bettiNumber0Count: 1,
      bettiNumber1Count: 1,
      crossCount: 0,
      forkCount: 0,
      freeEndCount: 0,
    };
    const counts = { ...loop };
    let service: IsClosedLoopAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsClosedLoopAttributeService, {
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
      Object.assign(counts, loop);
    });

    it.each([
      { change: {}, expected: true, reason: "one junction-free closed loop" },
      {
        change: { bettiNumber0Count: 2 },
        expected: false,
        reason: "two components",
      },
      {
        change: { bettiNumber1Count: 2 },
        expected: false,
        reason: "two cycles",
      },
      { change: { freeEndCount: 2 }, expected: false, reason: "two free ends" },
      { change: { forkCount: 2 }, expected: false, reason: "forks" },
      { change: { crossCount: 1 }, expected: false, reason: "a cross" },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(counts, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
