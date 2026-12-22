import { Module } from "@nestjs/common";

import { PostgresqlPortForwardModule } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.module";

import { IngestRunService } from "./ingest-run.service";

/**
 * Provides `IngestRunService`, which runs a schema's ingest procedure in a
 * project's local or cluster database.
 */
@Module({
  controllers: [],
  exports: [IngestRunService],
  imports: [PostgresqlPortForwardModule],
  providers: [IngestRunService],
})
export class IngestRunModule {}
