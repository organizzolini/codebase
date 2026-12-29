import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { WeighedFilesService } from "../../../../../weighed-files/weighed-files.service";

import { WeighedInputsService } from "./weighed-inputs.service";

describe(WeighedInputsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WeighedInputsService, {
      mocks: [WeighedFilesService],
    });

    expect(instance).toBeInstanceOf(WeighedInputsService);
  });
});
