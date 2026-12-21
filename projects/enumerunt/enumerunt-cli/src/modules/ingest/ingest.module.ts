import { Module } from "@nestjs/common";

import { EnumeruntDatabaseModule } from "@codebase/enumerunt-db";
import { LoggerModule } from "@codebase/observability";

import { IngestCommand } from "./ingest.command";
import { IngestService } from "./ingest.service";
import { CatalogIngestModule } from "./modules/catalog-ingest/catalog-ingest.module";
import { FiltersIngestModule } from "./modules/filters-ingest/filters-ingest.module";
import { NumbersIngestModule } from "./modules/numbers-ingest/numbers-ingest.module";

/** Registers the `ingest` command and the services that fill enumerunt-db. */
@Module({
  controllers: [],
  exports: [IngestCommand, IngestService],
  imports: [
    CatalogIngestModule,
    EnumeruntDatabaseModule,
    FiltersIngestModule,
    LoggerModule,
    NumbersIngestModule,
  ],
  providers: [IngestCommand, IngestService],
})
export class IngestModule {}
