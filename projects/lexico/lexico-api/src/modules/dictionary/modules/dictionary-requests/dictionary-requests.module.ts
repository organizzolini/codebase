import { Module } from "@nestjs/common";

import { CatalogModule } from "../catalog/catalog.module";
import { DictionaryFilterSqlModule } from "../dictionary-filter-sql/dictionary-filter-sql.module";

import { DictionaryRequestsService } from "./dictionary-requests.service";

/**
 * Checks dictionary queries, for every module that answers one.
 */
@Module({
  controllers: [],
  exports: [DictionaryRequestsService],
  imports: [CatalogModule, DictionaryFilterSqlModule],
  providers: [DictionaryRequestsService],
})
export class DictionaryRequestsModule {}
