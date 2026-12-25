import { Module } from "@nestjs/common";

import { AttributesModule } from "../attributes/attributes.module";
import { DictionaryFilterSqlModule } from "../dictionary-filter-sql/dictionary-filter-sql.module";

import { DictionaryRequestsService } from "./dictionary-requests.service";

/**
 * Checks dictionary queries, for every module that answers one.
 */
@Module({
  controllers: [],
  exports: [DictionaryRequestsService],
  imports: [AttributesModule, DictionaryFilterSqlModule],
  providers: [DictionaryRequestsService],
})
export class DictionaryRequestsModule {}
