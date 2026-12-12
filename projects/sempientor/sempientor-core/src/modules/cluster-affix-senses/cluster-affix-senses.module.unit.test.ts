import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ClusterAffixSensesModule } from "./cluster-affix-senses.module";
import { ClusterAffixSensesService } from "./cluster-affix-senses.service";

describe(ClusterAffixSensesModule, () => {
  it("exports the service", () => {
    expectModuleExports(ClusterAffixSensesModule, ClusterAffixSensesService);
  });
});
