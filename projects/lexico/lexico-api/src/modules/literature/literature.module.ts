import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import {
  Author,
  Line,
  Text,
  Token,
  TypeOrmModule,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";

import { WordsModule } from "../words/words.module";

import { LiteratureResolver } from "./literature.resolver";
import { LiteratureService } from "./literature.service";
import { AuthorsResolver } from "./modules/authors/authors.resolver";
import { LibraryResolver } from "./modules/library/library.resolver";
import { LibraryService } from "./modules/library/library.service";
import { LibraryQueryService } from "./modules/library/modules/query/library-query.service";
import { LinesResolver } from "./modules/lines/lines.resolver";
import { LiteratureMappingService } from "./modules/mapping/literature-mapping.service";
import { LiteraturePaginationService } from "./modules/pagination/literature-pagination.service";
import { LiteratureRelationsPagingService } from "./modules/relations/literature-relations-paging.service";
import { LiteratureRelationsLoader } from "./modules/relations/literature-relations.loader";
import { LiteratureRelationsService } from "./modules/relations/literature-relations.service";
import { TextsResolver } from "./modules/texts/texts.resolver";
import { TokensResolver } from "./modules/tokens/tokens.resolver";
import { WordCandidatesResolver } from "./modules/word-candidates/word-candidates.resolver";
import { WordCandidatesService } from "./modules/word-candidates/word-candidates.service";

/**
 * Module providing literature browsing, hierarchy, and search endpoints.
 */
@Module({
  controllers: [],
  exports: [
    LiteratureMappingService,
    LiteraturePaginationService,
    LiteratureService,
  ],
  imports: [
    GraphqlServerModule,
    WordsModule,
    TypeOrmModule.forFeature([Author, Text, Line, Token, WordForm, WordLexeme]),
  ],
  providers: [
    AuthorsResolver,
    TextsResolver,
    LinesResolver,
    TokensResolver,
    LiteratureResolver,
    LiteratureService,
    LiteratureRelationsService,
    LiteratureRelationsLoader,
    LibraryResolver,
    LibraryQueryService,
    LibraryService,
    LiteratureMappingService,
    LiteraturePaginationService,
    LiteratureRelationsPagingService,
    WordCandidatesResolver,
    WordCandidatesService,
  ],
})
export class LiteratureModule {}
