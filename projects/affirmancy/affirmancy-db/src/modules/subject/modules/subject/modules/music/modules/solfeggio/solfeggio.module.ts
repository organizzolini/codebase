import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../../../subject.module";

import { SolfeggioService } from "./solfeggio.service";

/** Owns the Solfeggio table and the seeding that fills it. */
@Module({
  controllers: [],
  exports: [SolfeggioService],
  imports: [SubjectModule],
  providers: [SolfeggioService],
})
export class SolfeggioModule {}
