import { Module } from "@nestjs/common";

import { Text, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { TextQueriesModule } from "./modules/text-queries/text-queries.module";
import { TextsNavigationModule } from "./modules/texts-navigation/texts-navigation.module";
import { TextsService } from "./texts.service";

/** Provides the TextsService, which looks up, lists, and searches texts. */
@Module({
  controllers: [],
  exports: [TextQueriesModule, TextsNavigationModule, TextsService],
  imports: [
    PaginationModule,
    TextQueriesModule,
    TextsNavigationModule,
    TypeOrmModule.forFeature([Text]),
  ],
  providers: [TextsService],
})
export class TextsModule {}
