import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { LexemesResolver } from "./lexemes.resolver";
import { LexemesService } from "./lexemes.service";
import { FormsService } from "./modules/forms/forms.service";
import { InflectionsService } from "./modules/inflections/inflections.service";

/**
 * Module providing dictionary lexeme lookup services and resolvers.
 */
@Module({
  controllers: [],
  exports: [FormsService, InflectionsService, LexemesService],
  imports: [GraphqlServerModule, TypeOrmModule.forFeature([Lexeme])],
  providers: [
    FormsService,
    InflectionsService,
    LexemesResolver,
    LexemesService,
  ],
})
export class LexemesModule {}
