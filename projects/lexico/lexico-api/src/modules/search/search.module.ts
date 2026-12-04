import { Module } from "@nestjs/common";

import {
  Lexeme,
  Translation,
  TypeOrmModule,
  Word,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";

import { LexemesModule } from "../lexemes/lexemes.module";
import { LiteratureModule } from "../literature/literature.module";
import { MacronsModule } from "../macrons/macrons.module";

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
    LexemesModule,
    LiteratureModule,
    MacronsModule,
    TypeOrmModule.forFeature([Lexeme, Word, Translation, WordLexeme, WordForm]),
  ],
  providers: [SearchMatchingService, SearchResolver, SearchService],
})
export class SearchModule {}
