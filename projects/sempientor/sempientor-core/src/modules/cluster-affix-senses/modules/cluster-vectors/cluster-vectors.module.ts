import { Module } from "@nestjs/common";

import { ClusterVectorsService } from "./cluster-vectors.service";
import { ClusterCentroidsModule } from "./modules/cluster-centroids/cluster-centroids.module";

/**
 * Registers the clustering of embedded vectors by cosine, which touches no
 * database and no model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ClusterVectorsService],
  imports: [ClusterCentroidsModule],
  providers: [ClusterVectorsService],
})
export class ClusterVectorsModule {}
