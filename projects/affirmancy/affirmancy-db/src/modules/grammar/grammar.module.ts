import { Module } from "@nestjs/common";

import { GrammarService } from "./grammar.service";

/** Owns the grammatical tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [GrammarService],
  imports: [],
  providers: [GrammarService],
})
export class GrammarModule {}
