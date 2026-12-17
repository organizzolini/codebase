import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { Line, Text, Token, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { LiteratureRelationsPagingService } from "./literature-relations-paging.service";
import { LiteratureRelationsLoader } from "./literature-relations.loader";
import { LiteratureRelationsService } from "./literature-relations.service";

/** Provides the paged relations between authors, texts, lines, and tokens. */
@Module({
  controllers: [],
  exports: [
    LiteratureRelationsLoader,
    LiteratureRelationsPagingService,
    LiteratureRelationsService,
  ],
  imports: [
    GraphqlServerModule,
    PaginationModule,
    TypeOrmModule.forFeature([Line, Text, Token]),
  ],
  providers: [
    LiteratureRelationsLoader,
    LiteratureRelationsPagingService,
    LiteratureRelationsService,
  ],
})
export class LiteratureRelationsModule {}
