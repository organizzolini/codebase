import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import {
  Lexeme,
  Translation,
  TypeOrmModule,
  Word,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";

import { LexemesModule } from "../lexemes/lexemes.module";
import { PaginationModule } from "../pagination/pagination.module";

import { MacronsModule } from "./modules/macrons/macrons.module";
import { SearchMatchingService } from "./modules/matching/search-matching.service";
import { SearchResolver } from "./search.resolver";
import { SearchService } from "./search.service";

/**
 * Search module providing dictionary search services and GraphQL resolvers.
 */
@Module({
  controllers: [],
  exports: [SearchService],
  imports: [
    GraphqlServerModule,
    LexemesModule,
    MacronsModule,
    PaginationModule,
    TypeOrmModule.forFeature([Lexeme, Word, Translation, WordLexeme, WordForm]),
  ],
  providers: [SearchMatchingService, SearchResolver, SearchService],
})
export class SearchModule {}
