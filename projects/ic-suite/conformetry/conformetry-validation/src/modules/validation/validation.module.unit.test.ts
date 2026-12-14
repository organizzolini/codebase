import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { RunnerModule } from "./modules/runner/runner.module";
import { ValidationDeduplicationModule } from "./modules/validation-deduplication/validation-deduplication.module";
import { ValidationFindingsModule } from "./modules/validation-findings/validation-findings.module";
import { ValidationScoringModule } from "./modules/validation-scoring/validation-scoring.module";
import { ValidationModule } from "./validation.module";
import { ValidationService } from "./validation.service";

const CHILD_MODULES = [
  RunnerModule,
  ValidationDeduplicationModule,
  ValidationFindingsModule,
  ValidationScoringModule,
];

describe(ValidationModule, () => {
  it("provides ValidationService and exports it", () => {
    expectModuleProvides(ValidationModule, ValidationService);
    expectModuleExports(ValidationModule, ValidationService);
  });

  it("imports and re-exports its child modules", () => {
    expectModuleImports(ValidationModule, ...CHILD_MODULES);
    expectModuleExports(ValidationModule, ...CHILD_MODULES);
  });
});
