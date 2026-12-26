import { Module } from "@nestjs/common";

import { DictionaryErrorsModule } from "../dictionary-requests/modules/dictionary-errors/dictionary-errors.module";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

/**
 * Attributes module: everything a dictionary query can name.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [DictionaryErrorsModule],
  providers: [AttributesResolver, AttributesService],
})
export class AttributesModule {}
