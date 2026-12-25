import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { SouthWestCornerCountAttributeService } from "./south-west-corner-count-attribute.service";

describe(SouthWestCornerCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: SouthWestCornerCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      SouthWestCornerCountAttributeService,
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
      SouthWestCornerCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(SouthWestCornerCountAttributeService);
  });

  it("counts corners whose ink leaves by south and west only", () => {
    expect(service.compute(contextService.create("03x01y505"))).toBe(2);
  });

  it("counts nothing for the other three corner orientations", () => {
    expect(service.compute(contextService.create("03x01ya96"))).toBe(0);
  });

  it("ignores forks and crosses that carry both arms", () => {
    expect(service.compute(contextService.create("03x01y7df"))).toBe(0);
  });
});
