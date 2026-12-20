import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../subject.module";

import { KabbalahService } from "./kabbalah.service";

/** Owns the Sefirah, Hebrew letter, chakra, Solfeggio and rune tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [KabbalahService],
  imports: [SubjectModule],
  providers: [KabbalahService],
})
export class KabbalahModule {}
