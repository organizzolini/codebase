import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CatalogModule } from "./catalog.module";
import { CatalogService } from "./catalog.service";

describe(CatalogModule, () => {
  it("compiles with its service and resolves it", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CatalogService, {
      imports: [CatalogModule],
    });

    expect(instance).toBeInstanceOf(CatalogService);
  });
});
