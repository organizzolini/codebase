import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { FacetsModule } from "./facets.module";
import { FacetsService } from "./facets.service";

describe(FacetsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(FacetsModule, FacetsService);
  });

  it("exports its service", () => {
    expectModuleExports(FacetsModule, FacetsService);
  });
});
