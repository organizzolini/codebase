import { Module } from "@nestjs/common";

import { ExportCoinagesService } from "./export-coinages.service";

/**
 * Registers the export service, which only reads the database and never calls
 * a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ExportCoinagesService],
  imports: [],
  providers: [ExportCoinagesService],
})
export class ExportCoinagesModule {}
