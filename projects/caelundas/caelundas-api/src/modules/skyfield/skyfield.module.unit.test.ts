import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldModule } from "./skyfield.module";
import { SkyfieldResolver } from "./skyfield.resolver";
import { SkyfieldService } from "./skyfield.service";

describe(SkyfieldModule, () => {
  it("provides its resolver and service", () => {
    expectModuleProvides(SkyfieldModule, SkyfieldResolver, SkyfieldService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldModule, SkyfieldService);
  });
});
