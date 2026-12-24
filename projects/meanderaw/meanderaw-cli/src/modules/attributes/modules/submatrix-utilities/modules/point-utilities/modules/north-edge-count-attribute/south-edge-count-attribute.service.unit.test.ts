import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { SouthEdgeCountAttributeService } from "./south-edge-count-attribute.service";

describe(SouthEdgeCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: SouthEdgeCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(SouthEdgeCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      SouthEdgeCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(SouthEdgeCountAttributeService);
  });

  it("counts every point with a south arm, whether it carries one, two, three, or four arms", () => {
    expect(service.compute(contextService.create("06x01y4cdf8b"))).toBe(4);
  });

  it("ignores points whose arms run only north, east, or west", () => {
    expect(service.compute(contextService.create("04x01yb832"))).toBe(0);
  });

  it("counts across every row of a closed rectangle", () => {
    expect(service.compute(contextService.create("04x02y6335a339"))).toBe(2);
  });
});
