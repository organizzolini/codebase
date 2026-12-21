import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { FiltersIngestService } from "./filters-ingest.service";

/** Owns the filters step: builds every group's filters and their bitmaps. */
@Module({
  controllers: [],
  exports: [FiltersIngestService],
  imports: [LoggerModule],
  providers: [FiltersIngestService],
})
export class FiltersIngestModule {}
