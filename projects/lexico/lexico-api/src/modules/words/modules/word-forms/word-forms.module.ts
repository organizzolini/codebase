import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { TypeOrmModule, WordForm } from "@codebase/lexico-db";

import { LexemesModule } from "../../../lexemes/lexemes.module";

import { WordFormsService } from "./word-forms.service";

/** Provides the WordFormsService, which finds and maps word-form links. */
@Module({
  controllers: [],
  exports: [WordFormsService],
  imports: [
    GraphqlServerModule,
    LexemesModule,
    TypeOrmModule.forFeature([WordForm]),
  ],
  providers: [WordFormsService],
})
export class WordFormsModule {}
