import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { IngestionModule } from "../ingestion/ingestion.module";

import { CoreService } from "./core.service";

/**
 * Wires up the sempientor logic over the shared database module and exposes
 * its entry services: ingestion today, surveys, assays, and renderers later.
 */
@Module({
  controllers: [],
  exports: [CoreService, IngestionModule],
  imports: [SempientorDatabaseModule, IngestionModule],
  providers: [CoreService],
})
export class CoreModule {}
