import { Module } from "@nestjs/common";

import { AttributesModule } from "../attributes/attributes.module";
import { MeaningModule } from "../meaning/meaning.module";

import { DictionaryFilteringService } from "./dictionary-filtering.service";
import { DictionaryMapModule } from "./modules/dictionary-map/dictionary-map.module";
import { DictionaryTextModule } from "./modules/dictionary-text/dictionary-text.module";

/**
 * Readies dictionary filters for the shared query builder.
 */
@Module({
  controllers: [],
  exports: [DictionaryFilteringService],
  imports: [
    AttributesModule,
    DictionaryMapModule,
    DictionaryTextModule,
    MeaningModule,
  ],
  providers: [DictionaryFilteringService],
})
export class DictionaryFilteringModule {}
