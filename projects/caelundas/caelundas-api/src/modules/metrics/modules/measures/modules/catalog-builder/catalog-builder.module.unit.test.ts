import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { CatalogBuilderModule } from "./catalog-builder.module";
import { CatalogBuilderService } from "./catalog-builder.service";

describe(CatalogBuilderModule, () => {
  it("provides its service", () => {
    expectModuleProvides(CatalogBuilderModule, CatalogBuilderService);
  });

  it("exports its service", () => {
    expectModuleExports(CatalogBuilderModule, CatalogBuilderService);
  });
});
