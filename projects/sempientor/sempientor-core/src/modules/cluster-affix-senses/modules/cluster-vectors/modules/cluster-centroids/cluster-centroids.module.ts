import { Module } from "@nestjs/common";

import { ClusterCentroidsService } from "./cluster-centroids.service";

/**
 * Registers the centroid arithmetic and the agglomerative merge of clusters,
 * which touch no database and no model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ClusterCentroidsService],
  imports: [],
  providers: [ClusterCentroidsService],
})
export class ClusterCentroidsModule {}
