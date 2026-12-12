import { Module } from "@nestjs/common";

import { SempientorCoreModule } from "@codebase/sempientor-core";

import { IngestCommand } from "./ingest.command";

/**
 * Registers the `ingest` command over the core module, which exports the
 * ingestion service the command calls.
 */
@Module({
  controllers: [],
  exports: [IngestCommand],
  imports: [SempientorCoreModule],
  providers: [IngestCommand],
})
export class IngestModule {}
