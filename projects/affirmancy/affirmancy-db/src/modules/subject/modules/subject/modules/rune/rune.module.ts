import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../subject.module";

import { RuneService } from "./rune.service";

/** Owns the rune and aett tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [RuneService],
  imports: [SubjectModule],
  providers: [RuneService],
})
export class RuneModule {}
