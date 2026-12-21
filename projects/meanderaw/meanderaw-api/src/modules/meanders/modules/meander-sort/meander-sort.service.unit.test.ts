import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { Characteristic } from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeanderSortService } from "./meander-sort.service";

describe(MeanderSortService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeanderSortService, {
      providers: [
        { provide: getRepositoryToken(Characteristic), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MeanderSortService);
  });
});
