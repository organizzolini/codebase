import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { EastForkCountAttributeService } from "./east-fork-count-attribute.service";

describe(EastForkCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: EastForkCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(EastForkCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      EastForkCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(EastForkCountAttributeService);
  });

  it("counts forks whose ink leaves by north, south, and east only", () => {
    expect(service.compute(contextService.create("05x01ye0ec0"))).toBe(2);
  });

  it("counts nothing for the other three fork orientations or a cross", () => {
    expect(service.compute(contextService.create("04x01yb7df"))).toBe(0);
  });
});
