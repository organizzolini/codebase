import { Module } from "@nestjs/common";

import { CentroidsService } from "./centroids.service";

/**
 * Centroids module: cluster centroids, compared and merged.
 */
@Module({
  controllers: [],
  exports: [CentroidsService],
  imports: [],
  providers: [CentroidsService],
})
export class CentroidsModule {}
