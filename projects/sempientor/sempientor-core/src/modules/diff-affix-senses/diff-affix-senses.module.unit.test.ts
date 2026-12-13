import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { DiffAffixSensesModule } from "./diff-affix-senses.module";
import { DiffAffixSensesService } from "./diff-affix-senses.service";

describe(DiffAffixSensesModule, () => {
  it("exports the service", () => {
    expectModuleExports(DiffAffixSensesModule, DiffAffixSensesService);
  });
});
