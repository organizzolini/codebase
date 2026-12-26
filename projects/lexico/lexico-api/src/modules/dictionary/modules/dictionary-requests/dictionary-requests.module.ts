import { Module } from "@nestjs/common";

import { QueryRootsModule } from "@codebase/interface";

import { AttributesModule } from "../attributes/attributes.module";
import { DictionaryErrorsModule } from "../dictionary-errors/dictionary-errors.module";

import { DictionaryRequestsService } from "./dictionary-requests.service";

/**
 * Checks dictionary queries, for every module that answers one.
 */
@Module({
  controllers: [],
  exports: [DictionaryRequestsService],
  imports: [AttributesModule, DictionaryErrorsModule, QueryRootsModule],
  providers: [DictionaryRequestsService],
})
export class DictionaryRequestsModule {}
