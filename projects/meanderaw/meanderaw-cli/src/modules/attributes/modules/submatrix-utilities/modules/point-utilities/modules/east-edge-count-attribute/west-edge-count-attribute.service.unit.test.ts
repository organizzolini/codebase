import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { WestEdgeCountAttributeService } from "./west-edge-count-attribute.service";

describe(WestEdgeCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: WestEdgeCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(WestEdgeCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      WestEdgeCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(WestEdgeCountAttributeService);
  });

  it("counts every point with a west arm, whether it carries one, two, three, or four arms", () => {
    expect(service.compute(contextService.create("06x01y13df2e"))).toBe(4);
  });

  it("ignores points whose arms run only north, south, or east", () => {
    expect(service.compute(contextService.create("04x01y2ec8"))).toBe(0);
  });

  it("counts across every row of a closed rectangle", () => {
    expect(service.compute(contextService.create("04x02y6335a339"))).toBe(6);
  });
});
