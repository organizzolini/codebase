import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { WordsModule } from "../../../words/words.module";

import { LiteratureMappingService } from "./literature-mapping.service";

/** Provides the mapping of literature entities to their GraphQL types. */
@Module({
  controllers: [],
  exports: [LiteratureMappingService],
  imports: [GraphqlServerModule, WordsModule],
  providers: [LiteratureMappingService],
})
export class LiteratureMappingModule {}
