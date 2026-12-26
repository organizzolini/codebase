import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../attributes/attributes.module";

import { DictionaryMapService } from "./dictionary-map.service";

/**
 * Maps the dictionary's attributes for the shared query builder.
 */
@Module({
  controllers: [],
  exports: [DictionaryMapService],
  imports: [AttributesModule],
  providers: [DictionaryMapService],
})
export class DictionaryMapModule {}
