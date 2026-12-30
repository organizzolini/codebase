import { Module } from "@nestjs/common";

import { QuerySqlFilteringModule } from "@codebase/persistence";

import { AttributesModule } from "../attributes/attributes.module";
import { DictionaryErrorsModule } from "../dictionary-errors/dictionary-errors.module";

import { DictionaryFilteringService } from "./dictionary-filtering.service";
import { DictionaryMapModule } from "./modules/dictionary-map/dictionary-map.module";
import { DictionaryTextModule } from "./modules/dictionary-text/dictionary-text.module";
import { MeaningModule } from "./modules/meaning/meaning.module";

/**
 * Readies dictionary filters for the shared query builder.
 */
@Module({
  controllers: [],
  exports: [DictionaryFilteringService],
  imports: [
    AttributesModule,
    DictionaryErrorsModule,
    DictionaryMapModule,
    DictionaryTextModule,
    MeaningModule,
    QuerySqlFilteringModule,
  ],
  providers: [DictionaryFilteringService],
})
export class DictionaryFilteringModule {}
