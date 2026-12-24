import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../submatrix-utilities.service";

import { HorizontalRectangleCountAttributeService } from "./horizontal-rectangle-count-attribute.service";
import { RectangleUtilitiesService } from "./rectangle-utilities.service";

describe(HorizontalRectangleCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: HorizontalRectangleCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      HorizontalRectangleCountAttributeService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [
          AttributeContextService,
          RectangleUtilitiesService,
          SubmatrixUtilitiesService,
        ],
      },
    );

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      HorizontalRectangleCountAttributeService,
      {
        mocks: [RectangleUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(HorizontalRectangleCountAttributeService);
  });

  it("counts the smallest rectangle wider than it is tall", () => {
    expect(service.compute(contextService.create("04x02y6350a390"))).toBe(1);
  });

  it("counts a larger rectangle wider than it is tall", () => {
    expect(
      service.compute(contextService.create("05x03y63350c00c0a3390")),
    ).toBe(1);
  });

  it("counts a rectangle that crosses the tile's seam", () => {
    expect(service.compute(contextService.create("04x02y3506390a"))).toBe(1);
  });

  it("counts nothing for squares or rectangles taller than they are wide", () => {
    expect(service.compute(contextService.create("03x02y650a90"))).toBe(0);
    expect(service.compute(contextService.create("03x03y650cc0a90"))).toBe(0);
  });

  it("ignores a ring that is divided or branched", () => {
    expect(service.compute(contextService.create("04x02y6750ab90"))).toBe(0);
    expect(service.compute(contextService.create("05x02y63710a3900"))).toBe(0);
  });
});
