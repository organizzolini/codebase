import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CatalogService } from "./catalog.service";

describe(CatalogService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CatalogService);

    expect(instance).toBeInstanceOf(CatalogService);
  });
});
