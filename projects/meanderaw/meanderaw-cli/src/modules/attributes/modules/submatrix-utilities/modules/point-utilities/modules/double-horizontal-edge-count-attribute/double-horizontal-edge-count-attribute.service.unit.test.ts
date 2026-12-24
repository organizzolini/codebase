import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { DoubleHorizontalEdgeCountAttributeService } from "./double-horizontal-edge-count-attribute.service";

describe(DoubleHorizontalEdgeCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: DoubleHorizontalEdgeCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      DoubleHorizontalEdgeCountAttributeService,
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
      DoubleHorizontalEdgeCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(DoubleHorizontalEdgeCountAttributeService);
  });

  it("counts points whose ink runs only east and west", () => {
    expect(service.compute(contextService.create("04x01y3303"))).toBe(3);
  });

  it("ignores forks and crosses that also run east and west", () => {
    expect(service.compute(contextService.create("04x01yb7bf"))).toBe(0);
  });

  it("ignores vertical points, corners, and bare points", () => {
    expect(service.compute(contextService.create("04x01yca60"))).toBe(0);
  });
});
