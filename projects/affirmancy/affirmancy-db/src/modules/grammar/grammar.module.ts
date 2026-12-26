import { Module } from "@nestjs/common";

import { DatabaseSeedingModule } from "../database/modules/database-seeding/database-seeding.module";
import { SubjectModule } from "../subject/subject.module";

import { GrammarService } from "./grammar.service";

/** Owns the grammatical tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [GrammarService],
  imports: [DatabaseSeedingModule, SubjectModule],
  providers: [GrammarService],
})
export class GrammarModule {}
