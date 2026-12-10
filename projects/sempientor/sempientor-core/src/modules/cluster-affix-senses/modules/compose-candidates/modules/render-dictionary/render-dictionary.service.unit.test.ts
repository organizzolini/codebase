import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderDictionaryService } from "./render-dictionary.service";

describe(RenderDictionaryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderDictionaryService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(RenderDictionaryService);
  });
});
