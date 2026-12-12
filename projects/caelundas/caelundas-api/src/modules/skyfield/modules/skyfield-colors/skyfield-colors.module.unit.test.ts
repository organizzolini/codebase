import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldColorsModule } from "./skyfield-colors.module";
import { SkyfieldColorsService } from "./skyfield-colors.service";

describe(SkyfieldColorsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldColorsModule, SkyfieldColorsService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldColorsModule, SkyfieldColorsService);
  });
});
