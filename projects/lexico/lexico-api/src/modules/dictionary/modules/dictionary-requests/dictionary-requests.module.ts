import { Module } from "@nestjs/common";

import { AttributesModule } from "../attributes/attributes.module";

import { DictionaryRequestsService } from "./dictionary-requests.service";

/**
 * Checks dictionary queries, for every module that answers one.
 */
@Module({
  controllers: [],
  exports: [DictionaryRequestsService],
  imports: [AttributesModule],
  providers: [DictionaryRequestsService],
})
export class DictionaryRequestsModule {}
