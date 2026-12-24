import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { SouthForkCountAttributeService } from "./south-fork-count-attribute.service";

describe(SouthForkCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: SouthForkCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(SouthForkCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      SouthForkCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(SouthForkCountAttributeService);
  });

  it("counts forks whose ink leaves by south, east, and west only", () => {
    expect(service.compute(contextService.create("05x01y70730"))).toBe(2);
  });

  it("counts nothing for the other three fork orientations or a cross", () => {
    expect(service.compute(contextService.create("05x01yb3edf"))).toBe(0);
  });
});
