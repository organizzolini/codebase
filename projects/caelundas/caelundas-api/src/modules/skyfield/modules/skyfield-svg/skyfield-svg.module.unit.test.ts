import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldSvgModule } from "./skyfield-svg.module";
import { SkyfieldSvgService } from "./skyfield-svg.service";

describe(SkyfieldSvgModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldSvgModule, SkyfieldSvgService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldSvgModule, SkyfieldSvgService);
  });
});
