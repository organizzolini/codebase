import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ValidationScoringModule } from "./validation-scoring.module";
import { ValidationScoringService } from "./validation-scoring.service";

describe(ValidationScoringModule, () => {
  it("exports and provides ValidationScoringService", () => {
    expectModuleExports(ValidationScoringModule, ValidationScoringService);
    expectModuleProvides(ValidationScoringModule, ValidationScoringService);
  });
});
