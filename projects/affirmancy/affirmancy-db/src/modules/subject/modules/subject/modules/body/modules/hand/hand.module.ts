import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../../../subject.module";

import { HandService } from "./hand.service";

/** Owns the hand region, phalanx, palm line and finger tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [HandService],
  imports: [SubjectModule],
  providers: [HandService],
})
export class HandModule {}
