import { Module } from "@nestjs/common";

import { AttributesModule } from "../attributes/attributes.module";

import { DictionaryRequestsService } from "./dictionary-requests.service";
import { DictionaryErrorsModule } from "./modules/dictionary-errors/dictionary-errors.module";

/**
 * Checks dictionary queries, for every module that answers one.
 */
@Module({
  controllers: [],
  exports: [DictionaryRequestsService],
  imports: [AttributesModule, DictionaryErrorsModule],
  providers: [DictionaryRequestsService],
})
export class DictionaryRequestsModule {}
