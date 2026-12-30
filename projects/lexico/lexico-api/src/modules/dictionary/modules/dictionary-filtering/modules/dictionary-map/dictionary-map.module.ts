import { Module } from "@nestjs/common";

import { QueryErrorsModule } from "../../../../../queries/modules/query-errors/query-errors.module";

import { DictionaryMapService } from "./dictionary-map.service";

/**
 * Maps the dictionary's attributes for the shared query builder.
 */
@Module({
  controllers: [],
  exports: [DictionaryMapService],
  imports: [QueryErrorsModule],
  providers: [DictionaryMapService],
})
export class DictionaryMapModule {}
