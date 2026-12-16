import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { FilteringModule } from "./filtering.module";
import { FilteringService } from "./filtering.service";
import { FilterableModule } from "./modules/filterable/filterable.module";

describe(FilteringModule, () => {
  it("provides its service", () => {
    expectModuleProvides(FilteringModule, FilteringService);
  });

  it("imports the module of the flag it reads", () => {
    expectModuleImports(FilteringModule, FilterableModule);
  });

  it("exports its service and the flag's module", () => {
    expectModuleExports(FilteringModule, FilteringService, FilterableModule);
  });
});
