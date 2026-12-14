import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ValidationFindingsModule } from "./validation-findings.module";
import { ValidationFindingsService } from "./validation-findings.service";

describe(ValidationFindingsModule, () => {
  it("exports and provides ValidationFindingsService", () => {
    expectModuleExports(ValidationFindingsModule, ValidationFindingsService);
    expectModuleProvides(ValidationFindingsModule, ValidationFindingsService);
  });
});
