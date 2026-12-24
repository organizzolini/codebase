import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { DoubleVerticalEdgeCountAttributeService } from "./double-vertical-edge-count-attribute.service";

describe(DoubleVerticalEdgeCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: DoubleVerticalEdgeCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      DoubleVerticalEdgeCountAttributeService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [AttributeContextService, SubmatrixUtilitiesService],
      },
    );

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      DoubleVerticalEdgeCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(DoubleVerticalEdgeCountAttributeService);
  });

  it("counts points whose ink runs only north and south", () => {
    expect(service.compute(contextService.create("01x03ycc0"))).toBe(2);
  });

  it("ignores forks and crosses that also run north and south", () => {
    expect(service.compute(contextService.create("04x01yc0de"))).toBe(1);
  });

  it("ignores horizontal points, corners, and bare points", () => {
    expect(service.compute(contextService.create("04x01y3a50"))).toBe(0);
  });
});
