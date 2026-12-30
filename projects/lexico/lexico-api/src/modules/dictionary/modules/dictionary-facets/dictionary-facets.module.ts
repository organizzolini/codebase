import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";
import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";
import {
  AnalyticalIngestModule,
  QuerySqlGroupingModule,
} from "@codebase/persistence";

import { AttributesModule } from "../attributes/attributes.module";
import { DictionaryFilteringModule } from "../dictionary-filtering/dictionary-filtering.module";
import { DictionaryRequestsModule } from "../dictionary-requests/dictionary-requests.module";

import { DictionaryFacetsResolver } from "./dictionary-facets.resolver";
import { DictionaryFacetsService } from "./dictionary-facets.service";

/**
 * Groups the lemmas a dictionary query matches under headings.
 */
@Module({
  controllers: [],
  exports: [DictionaryFacetsService],
  imports: [
    DictionaryFilteringModule,
    DictionaryRequestsModule,
    TypeOrmModule.forFeature([Lexeme]),
    AttributesModule,
    AnalyticalIngestModule,
    QueryPathsModule,
    QuerySqlGroupingModule,
  ],
  providers: [DictionaryFacetsResolver, DictionaryFacetsService],
})
export class DictionaryFacetsModule {}
