import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { Line, Text, Token, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { LiteratureRelationsLoader } from "./literature-relations.loader";
import { LiteratureRelationsService } from "./literature-relations.service";
import { LiteratureRelationsPagingModule } from "./modules/literature-relations-paging/literature-relations-paging.module";

/** Provides the paged relations between authors, texts, lines, and tokens. */
@Module({
  controllers: [],
  exports: [
    LiteratureRelationsLoader,
    LiteratureRelationsPagingModule,
    LiteratureRelationsService,
  ],
  imports: [
    GraphqlServerModule,
    LiteratureRelationsPagingModule,
    PaginationModule,
    TypeOrmModule.forFeature([Line, Text, Token]),
  ],
  providers: [LiteratureRelationsLoader, LiteratureRelationsService],
})
export class LiteratureRelationsModule {}
