import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LibraryService } from "./library.service";

describe(LibraryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryService);

    expect(instance).toBeInstanceOf(LibraryService);
  });
});
