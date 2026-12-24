import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../submatrix-utilities.service";

import { ForkCountAttributeService } from "./fork-count-attribute.service";
import { EastForkCountAttributeService } from "./modules/east-fork-count-attribute/east-fork-count-attribute.service";
import { WestForkCountAttributeService } from "./modules/east-fork-count-attribute/west-fork-count-attribute.service";
import { NorthForkCountAttributeService } from "./modules/north-fork-count-attribute/north-fork-count-attribute.service";
import { SouthForkCountAttributeService } from "./modules/north-fork-count-attribute/south-fork-count-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(ForkCountAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ForkCountAttributeService, {
      mocks: [
        NorthForkCountAttributeService,
        SouthForkCountAttributeService,
        EastForkCountAttributeService,
        WestForkCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(ForkCountAttributeService);
  });

  describe("with the real directional fork services", () => {
    let contextService: AttributeContextService;
    let service: ForkCountAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(ForkCountAttributeService, {
        imports: [CodeModule, MatrixModule],
        providers: [
          AttributeContextService,
          SubmatrixUtilitiesService,
          NorthForkCountAttributeService,
          SouthForkCountAttributeService,
          EastForkCountAttributeService,
          WestForkCountAttributeService,
        ],
      });

      contextService = await built.module.resolve(AttributeContextService);
      service = built.instance;
    });

    it("counts every fork orientation", () => {
      expect(service.compute(contextService.create("05x01yb7ed0"))).toBe(4);
    });

    it("ignores straight edges, corners, crosses, and bare points", () => {
      expect(service.compute(contextService.create("05x01y3caf0"))).toBe(0);
    });
  });

  describe("with mocked directional fork services", () => {
    const context: AttributeContext = {
      code: { columns: 1, digits: "0", repeats: 1, rows: 1 },
      columns: 1,
      matrix: [[{ east: false, north: false, south: false, west: false }]],
      rows: 1,
    };
    let service: ForkCountAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(ForkCountAttributeService, {
        providers: [
          {
            provide: NorthForkCountAttributeService,
            useValue: { compute: (): number => 1 },
          },
          {
            provide: SouthForkCountAttributeService,
            useValue: { compute: (): number => 2 },
          },
          {
            provide: EastForkCountAttributeService,
            useValue: { compute: (): number => 4 },
          },
          {
            provide: WestForkCountAttributeService,
            useValue: { compute: (): number => 8 },
          },
        ],
      });

      service = built.instance;
    });

    it("sums the four directional fork counts", () => {
      expect(service.compute(context)).toBe(15);
    });
  });
});
