import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../submatrix-utilities.service";

import { CrossCountAttributeService } from "./cross-count-attribute.service";

describe(CrossCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: CrossCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(CrossCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CrossCountAttributeService, {
      mocks: [SubmatrixUtilitiesService],
    });

    expect(instance).toBeInstanceOf(CrossCountAttributeService);
  });

  it("counts points whose ink leaves by all four arms", () => {
    expect(service.compute(contextService.create("04x01yf0f3"))).toBe(2);
  });

  it("ignores forks, which carry only three arms", () => {
    expect(service.compute(contextService.create("05x01yb7ed0"))).toBe(0);
  });
});
