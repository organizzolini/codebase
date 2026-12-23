import { Module } from "@nestjs/common";

import { IngestAnalyticalDataCommand } from "./ingest-analytical-data.command";
import { IngestRunModule } from "./modules/ingest-run/ingest-run.module";

/**
 * Registers the `ingest-analytical-data` command, which calls a schema's
 * ingest procedure in a project's local or cluster database.
 */
@Module({
  controllers: [],
  exports: [IngestAnalyticalDataCommand],
  imports: [IngestRunModule],
  providers: [IngestAnalyticalDataCommand],
})
export class IngestAnalyticalDataModule {}
