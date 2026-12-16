import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { FilterableModule } from "./filterable.module";
import { FilterableService } from "./filterable.service";

describe(FilterableModule, () => {
  it("provides its service", () => {
    expectModuleProvides(FilterableModule, FilterableService);
  });

  it("exports its service", () => {
    expectModuleExports(FilterableModule, FilterableService);
  });
});
