import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldStarsModule } from "./skyfield-stars.module";
import { SkyfieldStarsService } from "./skyfield-stars.service";

describe(SkyfieldStarsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldStarsModule, SkyfieldStarsService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldStarsModule, SkyfieldStarsService);
  });
});
