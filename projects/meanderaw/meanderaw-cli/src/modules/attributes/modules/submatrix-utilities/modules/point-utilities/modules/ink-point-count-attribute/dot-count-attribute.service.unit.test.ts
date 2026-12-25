import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { DotCountAttributeService } from "./dot-count-attribute.service";

describe(DotCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: DotCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(DotCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DotCountAttributeService, {
      mocks: [SubmatrixUtilitiesService],
    });

    expect(instance).toBeInstanceOf(DotCountAttributeService);
  });

  it("counts every bare point", () => {
    expect(service.compute(contextService.create("04x01y0300"))).toBe(3);
  });

  it("counts nothing when every point carries ink", () => {
    expect(service.compute(contextService.create("03x01y3a5"))).toBe(0);
  });

  it("counts a lone bare point", () => {
    expect(service.compute(contextService.create("01x01y0"))).toBe(1);
  });
});
