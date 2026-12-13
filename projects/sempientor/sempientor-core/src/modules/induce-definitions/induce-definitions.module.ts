import { Module } from "@nestjs/common";

import { ClusterAffixSensesModule } from "../cluster-affix-senses/cluster-affix-senses.module";
import { GraphRunsModule } from "../graph-runs/graph-runs.module";
import { ModelModule } from "../model/model.module";

import { InduceDefinitionsService } from "./induce-definitions.service";

/**
 * Registers the induce definitions service over the cluster service, the graph
 * runs that checkpoint it and the model contract, which binds to OpenRouter and
 * reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [InduceDefinitionsService],
  imports: [ClusterAffixSensesModule, GraphRunsModule, ModelModule],
  providers: [InduceDefinitionsService],
})
export class InduceDefinitionsModule {}
