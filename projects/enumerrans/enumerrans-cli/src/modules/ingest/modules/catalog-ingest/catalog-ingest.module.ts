import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CatalogIngestService } from "./catalog-ingest.service";

/** Owns the catalog step: upserts the catalog, its metric expressions and their joins. */
@Module({
  controllers: [],
  exports: [CatalogIngestService],
  imports: [LoggerModule],
  providers: [CatalogIngestService],
})
export class CatalogIngestModule {}
