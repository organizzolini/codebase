import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { LexemesResolver } from "./lexemes.resolver";
import { LexemesService } from "./lexemes.service";
import { FormsModule } from "./modules/forms/forms.module";
import { InflectionsModule } from "./modules/inflections/inflections.module";

/**
 * Module providing dictionary lexeme lookup services and resolvers.
 */
@Module({
  controllers: [],
  exports: [FormsModule, InflectionsModule, LexemesService],
  imports: [
    FormsModule,
    GraphqlServerModule,
    InflectionsModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [LexemesResolver, LexemesService],
})
export class LexemesModule {}
