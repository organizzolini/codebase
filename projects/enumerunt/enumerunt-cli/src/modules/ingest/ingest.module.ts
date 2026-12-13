import { Module } from "@nestjs/common";

import { EnumeruntDatabaseModule } from "@codebase/enumerunt-db";
import { LoggerModule } from "@codebase/observability";

import { IngestCommand } from "./ingest.command";
import { IngestService } from "./ingest.service";
import { CatalogIngestService } from "./modules/catalog/catalog-ingest.service";
import { FiltersIngestService } from "./modules/filters/filters-ingest.service";
import { NumbersIngestService } from "./modules/numbers/numbers-ingest.service";

/** Registers the `ingest` command and the services that fill enumerunt-db. */
@Module({
  controllers: [],
  exports: [IngestCommand, IngestService],
  imports: [EnumeruntDatabaseModule, LoggerModule],
  providers: [
    CatalogIngestService,
    FiltersIngestService,
    IngestCommand,
    IngestService,
    NumbersIngestService,
  ],
})
export class IngestModule {}
