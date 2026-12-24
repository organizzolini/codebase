import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { NorthWestCornerCountAttributeService } from "./north-west-corner-count-attribute.service";

describe(NorthWestCornerCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: NorthWestCornerCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      NorthWestCornerCountAttributeService,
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
      NorthWestCornerCountAttributeService,
      {
        mocks: [SubmatrixUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(NorthWestCornerCountAttributeService);
  });

  it("counts corners whose ink leaves by north and west only", () => {
    expect(service.compute(contextService.create("03x01y909"))).toBe(2);
  });

  it("counts nothing for the other three corner orientations", () => {
    expect(service.compute(contextService.create("03x01ya65"))).toBe(0);
  });

  it("ignores forks and crosses that carry both arms", () => {
    expect(service.compute(contextService.create("04x01yb3fd"))).toBe(0);
  });
});
