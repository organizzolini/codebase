import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { LexemesResolver } from "./lexemes.resolver";
import { LexemesService } from "./lexemes.service";
import { FormsModule } from "./modules/forms/forms.module";
import { InflectionsModule } from "./modules/inflections/inflections.module";
import { LexemeDetailsModule } from "./modules/lexeme-details/lexeme-details.module";
import { LexemeQueriesModule } from "./modules/lexeme-queries/lexeme-queries.module";

/**
 * Module providing dictionary lexeme lookup services and resolvers.
 */
@Module({
  controllers: [],
  exports: [
    FormsModule,
    InflectionsModule,
    LexemeDetailsModule,
    LexemeQueriesModule,
    LexemesService,
  ],
  imports: [
    FormsModule,
    GraphqlServerModule,
    InflectionsModule,
    LexemeDetailsModule,
    LexemeQueriesModule,
  ],
  providers: [LexemesResolver, LexemesService],
})
export class LexemesModule {}
