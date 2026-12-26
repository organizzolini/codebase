import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryErrorsService } from "./dictionary-errors.service";

describe(DictionaryErrorsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryErrorsService);

    expect(instance).toBeInstanceOf(DictionaryErrorsService);
  });
});
