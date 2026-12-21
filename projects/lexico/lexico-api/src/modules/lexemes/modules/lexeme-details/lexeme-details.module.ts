import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { LexemeDetailsService } from "./lexeme-details.service";

/** Provides GraphQL mapping for lexeme principal parts, pronunciations, and translations. */
@Module({
  controllers: [],
  exports: [LexemeDetailsService],
  imports: [GraphqlServerModule],
  providers: [LexemeDetailsService],
})
export class LexemeDetailsModule {}
