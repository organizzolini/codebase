import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { DistinctnessModule } from "./distinctness.module";
import { DistinctnessService } from "./distinctness.service";

describe(DistinctnessModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(DistinctnessModule, DistinctnessService);
    expectModuleExports(DistinctnessModule, DistinctnessService);
  });
});
