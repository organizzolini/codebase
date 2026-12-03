import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { FilteringModule } from "./filtering.module";
import { FilteringService } from "./filtering.service";
import { FilterableService } from "./modules/filterable/filterable.service";

describe(FilteringModule, () => {
  it("provides its services", () => {
    expectModuleProvides(FilteringModule, FilteringService, FilterableService);
  });

  it("exports its services", () => {
    expectModuleExports(FilteringModule, FilteringService, FilterableService);
  });
});
