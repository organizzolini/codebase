import { Module } from "@nestjs/common";

import { Text, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { TextsService } from "./texts.service";

/** Provides the TextsService, which looks up, lists, and searches texts. */
@Module({
  controllers: [],
  exports: [TextsService],
  imports: [PaginationModule, TypeOrmModule.forFeature([Text])],
  providers: [TextsService],
})
export class TextsModule {}
