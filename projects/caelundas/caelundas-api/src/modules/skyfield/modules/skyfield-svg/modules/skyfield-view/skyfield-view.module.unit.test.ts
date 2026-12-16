import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldViewModule } from "./skyfield-view.module";
import { SkyfieldViewService } from "./skyfield-view.service";

describe(SkyfieldViewModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldViewModule, SkyfieldViewService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldViewModule, SkyfieldViewService);
  });
});
