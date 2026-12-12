import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SortingModule } from "./sorting.module";
import { SortingService } from "./sorting.service";

describe(SortingModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SortingModule, SortingService);
  });

  it("exports its service", () => {
    expectModuleExports(SortingModule, SortingService);
  });
});
