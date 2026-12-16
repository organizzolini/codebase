import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { FilteringReadModule } from "./filtering-read.module";
import { FilteringReadService } from "./filtering-read.service";

describe(FilteringReadModule, () => {
  it("provides its service", () => {
    expectModuleProvides(FilteringReadModule, FilteringReadService);
  });

  it("exports its service", () => {
    expectModuleExports(FilteringReadModule, FilteringReadService);
  });
});
