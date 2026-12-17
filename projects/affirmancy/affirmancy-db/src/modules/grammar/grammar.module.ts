import { Module } from "@nestjs/common";

import { SubjectModule } from "../subject/subject.module";

import { GrammarService } from "./grammar.service";

/** Owns the grammatical tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [GrammarService],
  imports: [SubjectModule],
  providers: [GrammarService],
})
export class GrammarModule {}
