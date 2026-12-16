import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldProjectionModule } from "./skyfield-projection.module";
import { SkyfieldProjectionService } from "./skyfield-projection.service";

describe(SkyfieldProjectionModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldProjectionModule, SkyfieldProjectionService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldProjectionModule, SkyfieldProjectionService);
  });
});
