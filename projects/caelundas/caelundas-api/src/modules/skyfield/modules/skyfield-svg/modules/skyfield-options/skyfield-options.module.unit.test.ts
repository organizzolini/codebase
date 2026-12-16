import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldOptionsModule } from "./skyfield-options.module";
import { SkyfieldOptionsService } from "./skyfield-options.service";

describe(SkyfieldOptionsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldOptionsModule, SkyfieldOptionsService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldOptionsModule, SkyfieldOptionsService);
  });
});
