import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldEclipticModule } from "./skyfield-ecliptic.module";
import { SkyfieldEclipticService } from "./skyfield-ecliptic.service";

describe(SkyfieldEclipticModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldEclipticModule, SkyfieldEclipticService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldEclipticModule, SkyfieldEclipticService);
  });
});
