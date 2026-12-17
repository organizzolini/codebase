import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../../../characteristic-context/characteristic-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { SouthWestCornerCountCharacteristicService } from "./south-west-corner-count-characteristic.service";

describe(SouthWestCornerCountCharacteristicService, () => {
  let contextService: CharacteristicContextService;
  let service: SouthWestCornerCountCharacteristicService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      SouthWestCornerCountCharacteristicService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [CharacteristicContextService, SubmatrixUtilitiesService],
      },
    );

    contextService = await built.module.resolve(CharacteristicContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      SouthWestCornerCountCharacteristicService,
      { mocks: [SubmatrixUtilitiesService] },
    );

    expect(instance).toBeInstanceOf(SouthWestCornerCountCharacteristicService);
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
