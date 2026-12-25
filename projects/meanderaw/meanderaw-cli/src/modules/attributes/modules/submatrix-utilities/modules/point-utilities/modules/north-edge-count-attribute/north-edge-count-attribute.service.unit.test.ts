import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { NorthEdgeCountAttributeService } from "./north-edge-count-attribute.service";

describe(NorthEdgeCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: NorthEdgeCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(NorthEdgeCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      NorthEdgeCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(NorthEdgeCountAttributeService);
  });

  it("counts every point with a north arm, whether it carries one, two, three, or four arms", () => {
    expect(service.compute(contextService.create("06x01y8cef70"))).toBe(4);
  });

  it("ignores points whose arms run only south, east, or west", () => {
    expect(service.compute(contextService.create("04x01y7430"))).toBe(0);
  });

  it("counts across every row of a closed rectangle", () => {
    expect(service.compute(contextService.create("04x02y6335a339"))).toBe(2);
  });
});
