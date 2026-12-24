import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { WestForkCountAttributeService } from "./west-fork-count-attribute.service";

describe(WestForkCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: WestForkCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(WestForkCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      WestForkCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(WestForkCountAttributeService);
  });

  it("counts forks whose ink leaves by north, south, and west only", () => {
    expect(service.compute(contextService.create("05x01yd0dc0"))).toBe(2);
  });

  it("counts nothing for the other three fork orientations or a cross", () => {
    expect(service.compute(contextService.create("04x01yb7ef"))).toBe(0);
  });
});
