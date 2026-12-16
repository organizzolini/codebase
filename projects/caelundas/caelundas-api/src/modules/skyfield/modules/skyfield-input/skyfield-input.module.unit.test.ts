import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldInputModule } from "./skyfield-input.module";
import { SkyfieldInputService } from "./skyfield-input.service";

describe(SkyfieldInputModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldInputModule, SkyfieldInputService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldInputModule, SkyfieldInputService);
  });
});
