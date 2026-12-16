import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { InputOptionsModule } from "./input-options.module";
import { InputOptionsService } from "./input-options.service";

describe(InputOptionsModule, () => {
  it("exports and provides InputOptionsService", () => {
    expectModuleExports(InputOptionsModule, InputOptionsService);
    expectModuleProvides(InputOptionsModule, InputOptionsService);
  });
});
