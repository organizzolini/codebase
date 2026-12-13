import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ClusterAffixSensesModule } from "../cluster-affix-senses/cluster-affix-senses.module";
import { GraphRunsModule } from "../graph-runs/graph-runs.module";
import { ModelModule } from "../model/model.module";

import { InduceDefinitionsModule } from "./induce-definitions.module";
import { InduceDefinitionsService } from "./induce-definitions.service";

describe(InduceDefinitionsModule, () => {
  it("imports the cluster, graph run and model modules and exports the service", () => {
    expectModuleImports(
      InduceDefinitionsModule,
      ClusterAffixSensesModule,
      GraphRunsModule,
      ModelModule,
    );
    expectModuleExports(InduceDefinitionsModule, InduceDefinitionsService);
  });
});
