import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FileImportService } from "../file-import/file-import.service";

import { ReadDecompositionsService } from "./modules/read-decompositions/read-decompositions.service";
import { MorphemizeService } from "./morphemize.service";

describe(MorphemizeService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MorphemizeService, {
      mocks: [FileImportService],
      providers: [ReadDecompositionsService],
    });

    expect(instance).toBeInstanceOf(MorphemizeService);
  });
});
