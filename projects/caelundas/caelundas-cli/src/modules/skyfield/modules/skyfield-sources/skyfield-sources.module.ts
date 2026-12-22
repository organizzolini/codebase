import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SkyfieldSourcesService } from "./skyfield-sources.service";

/**
 * Reads the files the skyfield is ingested from, downloading those given as URLs.
 */
@Module({
  controllers: [],
  exports: [SkyfieldSourcesService],
  imports: [LoggerModule],
  providers: [SkyfieldSourcesService],
})
export class SkyfieldSourcesModule {}
