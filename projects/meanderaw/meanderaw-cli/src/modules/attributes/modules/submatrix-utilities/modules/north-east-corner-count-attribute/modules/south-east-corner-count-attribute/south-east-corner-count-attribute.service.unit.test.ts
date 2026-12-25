import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { SouthEastCornerCountAttributeService } from "./south-east-corner-count-attribute.service";

describe(SouthEastCornerCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: SouthEastCornerCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      SouthEastCornerCountAttributeService,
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
      SouthEastCornerCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(SouthEastCornerCountAttributeService);
  });

  it("counts corners whose ink leaves by south and east only", () => {
    expect(service.compute(contextService.create("03x01y606"))).toBe(2);
  });

  it("counts nothing for the other three corner orientations", () => {
    expect(service.compute(contextService.create("03x01ya95"))).toBe(0);
  });

  it("ignores forks and crosses that carry both arms", () => {
    expect(service.compute(contextService.create("03x01y7ef"))).toBe(0);
  });
});
