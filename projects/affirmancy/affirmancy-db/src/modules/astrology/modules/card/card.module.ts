import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../subject/subject.module";

import { CardService } from "./card.service";

/** Owns the tarot and Lenormand card tables, their deck, suit, rank, decan and sign decan tables, and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [CardService],
  imports: [SubjectModule],
  providers: [CardService],
})
export class CardModule {}
