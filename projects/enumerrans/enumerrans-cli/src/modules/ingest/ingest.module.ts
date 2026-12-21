import { Module } from "@nestjs/common";

import { EnumerransDatabaseModule } from "@codebase/enumerrans-db";
import { LoggerModule } from "@codebase/observability";

import { IngestCommand } from "./ingest.command";
import { IngestService } from "./ingest.service";
import { CatalogIngestModule } from "./modules/catalog-ingest/catalog-ingest.module";
import { FiltersIngestModule } from "./modules/filters-ingest/filters-ingest.module";
import { NumbersIngestModule } from "./modules/numbers-ingest/numbers-ingest.module";

/** Registers the `ingest` command and the services that fill enumerrans-db. */
@Module({
  controllers: [],
  exports: [IngestCommand, IngestService],
  imports: [
    CatalogIngestModule,
    EnumerransDatabaseModule,
    FiltersIngestModule,
    LoggerModule,
    NumbersIngestModule,
  ],
  providers: [IngestCommand, IngestService],
})
export class IngestModule {}
