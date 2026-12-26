import { Module } from "@nestjs/common";

import { DictionaryErrorsModule } from "../../../dictionary-requests/modules/dictionary-errors/dictionary-errors.module";

import { DictionaryMapService } from "./dictionary-map.service";

/**
 * Maps the dictionary's attributes for the shared query builder.
 */
@Module({
  controllers: [],
  exports: [DictionaryMapService],
  imports: [DictionaryErrorsModule],
  providers: [DictionaryMapService],
})
export class DictionaryMapModule {}
