import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { NorthEastCornerCountAttributeService } from "./north-east-corner-count-attribute.service";

describe(NorthEastCornerCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: NorthEastCornerCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      NorthEastCornerCountAttributeService,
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
      NorthEastCornerCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(NorthEastCornerCountAttributeService);
  });

  it("counts corners whose ink leaves by north and east only", () => {
    expect(service.compute(contextService.create("03x01ya0a"))).toBe(2);
  });

  it("counts nothing for the other three corner orientations", () => {
    expect(service.compute(contextService.create("03x01y965"))).toBe(0);
  });

  it("ignores forks and crosses that carry both arms", () => {
    expect(service.compute(contextService.create("04x01yf3eb"))).toBe(0);
  });
});
