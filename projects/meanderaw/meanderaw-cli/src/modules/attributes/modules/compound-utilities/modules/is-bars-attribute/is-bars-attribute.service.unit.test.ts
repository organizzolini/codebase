import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { EdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-attribute/edge-count-attribute.service";
import { EastEdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/east-edge-count-attribute/east-edge-count-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../../../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsBarsAttributeService } from "./is-bars-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsBarsAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsBarsAttributeService, {
      mocks: [
        DotCountAttributeService,
        EastEdgeCountAttributeService,
        EdgeCountAttributeService,
        LongestVerticalRunLengthAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsBarsAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsBarsAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsBarsAttributeService);
    });

    it.each([
      { code: "01x02y48", expected: true, shape: "two bars" },
      { code: "01x03y4c8", expected: true, shape: "three bars" },
      { code: "01x04y4cc8", expected: true, shape: "four bars" },
      { code: "02x06y56a9659a3321", expected: false, shape: "a tangled weave" },
      {
        code: "02x06y21659a56a921",
        expected: false,
        shape: "a staggered weave",
      },
    ])("reports $expected for $shape ($code)", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const context: AttributeContext = {
      code: { columns: 3, digits: "000000", repeats: 1, rows: 3 },
      columns: 3,
      matrix: [],
      rows: 3,
    };
    const base = {
      dotCount: 0,
      eastEdgeCount: 0,
      edgeCount: 4,
      longestVerticalRunLength: 2,
    };
    const values = { ...base };
    let service: IsBarsAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsBarsAttributeService, {
        providers: [
          {
            provide: DotCountAttributeService,
            useValue: { compute: (): number => values.dotCount },
          },
          {
            provide: EastEdgeCountAttributeService,
            useValue: { compute: (): number => values.eastEdgeCount },
          },
          {
            provide: EdgeCountAttributeService,
            useValue: { compute: (): number => values.edgeCount },
          },
          {
            provide: LongestVerticalRunLengthAttributeService,
            useValue: {
              compute: (): number => values.longestVerticalRunLength,
            },
          },
        ],
      });

      service = built.instance;
    });

    beforeEach(() => {
      Object.assign(values, base);
    });

    it.each([
      { change: {}, expected: true, reason: "full-depth vertical bars" },
      { change: { edgeCount: 1 }, expected: true, reason: "a single edge" },
      { change: { edgeCount: 0 }, expected: false, reason: "no edges" },
      { change: { eastEdgeCount: 1 }, expected: false, reason: "an east arm" },
      { change: { dotCount: 1 }, expected: false, reason: "a bare dot" },
      {
        change: { longestVerticalRunLength: 1 },
        expected: false,
        reason: "a run one short of the band",
      },
      {
        change: { longestVerticalRunLength: 3 },
        expected: false,
        reason: "a run past the band",
      },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
