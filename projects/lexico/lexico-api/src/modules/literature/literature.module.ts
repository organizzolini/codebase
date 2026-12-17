import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { PaginationModule } from "../pagination/pagination.module";

import { LiteratureResolver } from "./literature.resolver";
import { LiteratureService } from "./literature.service";
import { AuthorsModule } from "./modules/authors/authors.module";
import { AuthorsResolver } from "./modules/authors/authors.resolver";
import { LibraryModule } from "./modules/library/library.module";
import { LinesModule } from "./modules/lines/lines.module";
import { LinesResolver } from "./modules/lines/lines.resolver";
import { LiteratureMappingModule } from "./modules/literature-mapping/literature-mapping.module";
import { LiteratureRelationsModule } from "./modules/literature-relations/literature-relations.module";
import { TextsModule } from "./modules/texts/texts.module";
import { TextsResolver } from "./modules/texts/texts.resolver";
import { TokensModule } from "./modules/tokens/tokens.module";
import { TokensResolver } from "./modules/tokens/tokens.resolver";
import { WordCandidatesModule } from "./modules/word-candidates/word-candidates.module";

/**
 * Module providing literature browsing, hierarchy, and search endpoints.
 */
@Module({
  controllers: [],
  exports: [LiteratureMappingModule, LiteratureService],
  imports: [
    AuthorsModule,
    GraphqlServerModule,
    LibraryModule,
    LinesModule,
    LiteratureMappingModule,
    LiteratureRelationsModule,
    PaginationModule,
    TextsModule,
    TokensModule,
    WordCandidatesModule,
  ],
  providers: [
    AuthorsResolver,
    LinesResolver,
    LiteratureResolver,
    LiteratureService,
    TextsResolver,
    TokensResolver,
  ],
})
export class LiteratureModule {}
