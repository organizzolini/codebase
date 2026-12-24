import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { LexemesModule } from "../../../../../lexemes/lexemes.module";

import { SearchMatchingService } from "./search-matching.service";

/** Provides the scoring and shaping of dictionary search matches. */
@Module({
  controllers: [],
  exports: [SearchMatchingService],
  imports: [GraphqlServerModule, LexemesModule],
  providers: [SearchMatchingService],
})
export class SearchMatchingModule {}
