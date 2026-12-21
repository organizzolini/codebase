import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Author, Text } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { LiteratureAuthorEraService } from "./literature-author-era.service";

/** Provides the era of each ingested author. */
@Module({
  controllers: [],
  exports: [LiteratureAuthorEraService],
  imports: [LoggerModule, TypeOrmModule.forFeature([Author, Text])],
  providers: [LiteratureAuthorEraService],
})
export class LiteratureAuthorEraModule {}
