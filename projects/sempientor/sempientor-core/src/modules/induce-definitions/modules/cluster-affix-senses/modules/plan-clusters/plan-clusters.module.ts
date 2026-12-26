import { Module } from "@nestjs/common";

import { CentroidsModule } from "./modules/centroids/centroids.module";
import { PlanClustersService } from "./plan-clusters.service";

/**
 * Registers the cluster planning service, which induces clusters over embedded
 * senses and reconciles them against stored morpheme senses.
 */
@Module({
  controllers: [],
  exports: [PlanClustersService],
  imports: [CentroidsModule],
  providers: [PlanClustersService],
})
export class PlanClustersModule {}
