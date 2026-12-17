import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../../../characteristic-context/characteristic-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { SouthEastCornerCountCharacteristicService } from "./south-east-corner-count-characteristic.service";

describe(SouthEastCornerCountCharacteristicService, () => {
  let contextService: CharacteristicContextService;
  let service: SouthEastCornerCountCharacteristicService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      SouthEastCornerCountCharacteristicService,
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
      SouthEastCornerCountCharacteristicService,
      { mocks: [SubmatrixUtilitiesService] },
    );

    expect(instance).toBeInstanceOf(SouthEastCornerCountCharacteristicService);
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
