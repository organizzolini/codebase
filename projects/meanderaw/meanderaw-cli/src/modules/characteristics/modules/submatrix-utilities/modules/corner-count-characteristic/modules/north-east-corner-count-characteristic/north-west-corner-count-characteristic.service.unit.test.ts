import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../../../characteristic-context/characteristic-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import { NorthWestCornerCountCharacteristicService } from "./north-west-corner-count-characteristic.service";

describe(NorthWestCornerCountCharacteristicService, () => {
  let contextService: CharacteristicContextService;
  let service: NorthWestCornerCountCharacteristicService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      NorthWestCornerCountCharacteristicService,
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
      NorthWestCornerCountCharacteristicService,
      { mocks: [SubmatrixUtilitiesService] },
    );

    expect(instance).toBeInstanceOf(NorthWestCornerCountCharacteristicService);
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
