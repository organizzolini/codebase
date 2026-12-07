import { Module } from "@nestjs/common";

import { IngestionOptionsService } from "./ingestion-options.service";

/**
 * Provides the flag reading and prompting every ingestion command shares.
 */
@Module({
  controllers: [],
  exports: [IngestionOptionsService],
  imports: [],
  providers: [IngestionOptionsService],
})
export class IngestionOptionsModule {}
