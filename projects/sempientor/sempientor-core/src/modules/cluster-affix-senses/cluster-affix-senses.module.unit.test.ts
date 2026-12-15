import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ClusterAffixSensesModule } from "./cluster-affix-senses.module";
import { ClusterAffixSensesService } from "./cluster-affix-senses.service";
import { ClusterVectorsModule } from "./modules/cluster-vectors/cluster-vectors.module";

describe(ClusterAffixSensesModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(ClusterAffixSensesModule, ClusterVectorsModule);
    expectModuleExports(ClusterAffixSensesModule, ClusterAffixSensesService);
  });
});
