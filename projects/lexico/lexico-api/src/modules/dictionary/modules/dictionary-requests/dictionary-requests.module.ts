import { Module } from "@nestjs/common";

import { QueriesModule } from "../../../queries/queries.module";
import { AttributesModule } from "../attributes/attributes.module";

import { DictionaryRequestsService } from "./dictionary-requests.service";

/**
 * Checks dictionary queries, for every module that answers one.
 */
@Module({
  controllers: [],
  exports: [DictionaryRequestsService],
  imports: [AttributesModule, QueriesModule],
  providers: [DictionaryRequestsService],
})
export class DictionaryRequestsModule {}
