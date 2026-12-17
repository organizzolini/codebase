import { Module } from "@nestjs/common";

import { Token, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { TokensService } from "./tokens.service";

/** Provides the TokensService, which looks up, lists, and searches tokens. */
@Module({
  controllers: [],
  exports: [TokensService],
  imports: [PaginationModule, TypeOrmModule.forFeature([Token])],
  providers: [TokensService],
})
export class TokensModule {}
