import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../characteristic-context/characteristic-context.service";
import { BettiNumber0CountCharacteristicService } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.service";
import { BettiNumber1CountCharacteristicService } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-1-count-characteristic.service";
import { FreeEndCountCharacteristicService } from "../../../path-utilities/modules/betti-number-0-count-characteristic/free-end-count-characteristic.service";
import { CrossCountCharacteristicService } from "../../../submatrix-utilities/modules/cross-count-characteristic/cross-count-characteristic.service";
import { ForkCountCharacteristicService } from "../../../submatrix-utilities/modules/fork-count-characteristic/fork-count-characteristic.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";

import { IsClosedLoopCharacteristicModule } from "./is-closed-loop-characteristic.module";
import { IsClosedLoopCharacteristicService } from "./is-closed-loop-characteristic.service";

import type { CharacteristicContext } from "../../../../characteristics.types";

describe(IsClosedLoopCharacteristicService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      IsClosedLoopCharacteristicService,
      {
        mocks: [
          BettiNumber0CountCharacteristicService,
          BettiNumber1CountCharacteristicService,
          CompoundUtilitiesService,
          FreeEndCountCharacteristicService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(IsClosedLoopCharacteristicService);
  });

  describe("with the real characteristic services", () => {
    let contextService: CharacteristicContextService;
    let service: IsClosedLoopCharacteristicService;

    beforeAll(async () => {
      const real = await buildTestingModule(CharacteristicContextService, {
        imports: [CodeModule, MatrixModule, IsClosedLoopCharacteristicModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsClosedLoopCharacteristicService);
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

  describe("with mocked characteristic services", () => {
    const context: CharacteristicContext = {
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
    let service: IsClosedLoopCharacteristicService;

    beforeAll(async () => {
      const built = await buildTestingModule(
        IsClosedLoopCharacteristicService,
        {
          providers: [
            CompoundUtilitiesService,
            {
              provide: BettiNumber0CountCharacteristicService,
              useValue: { compute: (): number => counts.bettiNumber0Count },
            },
            {
              provide: BettiNumber1CountCharacteristicService,
              useValue: { compute: (): number => counts.bettiNumber1Count },
            },
            {
              provide: CrossCountCharacteristicService,
              useValue: { compute: (): number => counts.crossCount },
            },
            {
              provide: ForkCountCharacteristicService,
              useValue: { compute: (): number => counts.forkCount },
            },
            {
              provide: FreeEndCountCharacteristicService,
              useValue: { compute: (): number => counts.freeEndCount },
            },
          ],
        },
      );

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
