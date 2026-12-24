import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { NorthForkCountAttributeService } from "./north-fork-count-attribute.service";

describe(NorthForkCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: NorthForkCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(NorthForkCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      NorthForkCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(NorthForkCountAttributeService);
  });

  it("counts forks whose ink leaves by north, east, and west only", () => {
    expect(service.compute(contextService.create("05x01yb0b30"))).toBe(2);
  });

  it("counts nothing for the other three fork orientations or a cross", () => {
    expect(service.compute(contextService.create("04x01y7edf"))).toBe(0);
  });
});
