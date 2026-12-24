import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../submatrix-utilities.service";

import { CornerCountAttributeService } from "./corner-count-attribute.service";
import { NorthEastCornerCountAttributeService } from "./modules/north-east-corner-count-attribute/north-east-corner-count-attribute.service";
import { NorthWestCornerCountAttributeService } from "./modules/north-east-corner-count-attribute/north-west-corner-count-attribute.service";
import { SouthEastCornerCountAttributeService } from "./modules/south-east-corner-count-attribute/south-east-corner-count-attribute.service";
import { SouthWestCornerCountAttributeService } from "./modules/south-east-corner-count-attribute/south-west-corner-count-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(CornerCountAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CornerCountAttributeService, {
      mocks: [
        NorthEastCornerCountAttributeService,
        NorthWestCornerCountAttributeService,
        SouthEastCornerCountAttributeService,
        SouthWestCornerCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(CornerCountAttributeService);
  });

  describe("with the real directional corner services", () => {
    let contextService: AttributeContextService;
    let service: CornerCountAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(CornerCountAttributeService, {
        imports: [CodeModule, MatrixModule],
        providers: [
          AttributeContextService,
          SubmatrixUtilitiesService,
          NorthEastCornerCountAttributeService,
          NorthWestCornerCountAttributeService,
          SouthEastCornerCountAttributeService,
          SouthWestCornerCountAttributeService,
        ],
      });

      contextService = await built.module.resolve(AttributeContextService);
      service = built.instance;
    });

    it("counts every corner orientation", () => {
      expect(service.compute(contextService.create("05x01ya9650"))).toBe(4);
    });

    it("ignores straight edges, forks, crosses, and bare points", () => {
      expect(service.compute(contextService.create("05x01y3c7f0"))).toBe(0);
    });
  });

  describe("with mocked directional corner services", () => {
    const context: AttributeContext = {
      code: { columns: 1, digits: "0", repeats: 1, rows: 1 },
      columns: 1,
      matrix: [[{ east: false, north: false, south: false, west: false }]],
      rows: 1,
    };
    let service: CornerCountAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(CornerCountAttributeService, {
        providers: [
          {
            provide: NorthEastCornerCountAttributeService,
            useValue: { compute: (): number => 1 },
          },
          {
            provide: NorthWestCornerCountAttributeService,
            useValue: { compute: (): number => 2 },
          },
          {
            provide: SouthEastCornerCountAttributeService,
            useValue: { compute: (): number => 4 },
          },
          {
            provide: SouthWestCornerCountAttributeService,
            useValue: { compute: (): number => 8 },
          },
        ],
      });

      service = built.instance;
    });

    it("sums the four directional corner counts", () => {
      expect(service.compute(context)).toBe(15);
    });
  });
});
