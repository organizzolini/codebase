import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { EastEdgeCountAttributeService } from "./east-edge-count-attribute.service";

describe(EastEdgeCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: EastEdgeCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(EastEdgeCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      EastEdgeCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(EastEdgeCountAttributeService);
  });

  it("counts every point with an east arm, whether it carries one, two, three, or four arms", () => {
    expect(service.compute(contextService.create("06x01y23ef15"))).toBe(4);
  });

  it("ignores points whose arms run only north, south, or west", () => {
    expect(service.compute(contextService.create("04x01y1dc4"))).toBe(0);
  });

  it("counts across every row of a closed rectangle", () => {
    expect(service.compute(contextService.create("04x02y6335a339"))).toBe(6);
  });
});
