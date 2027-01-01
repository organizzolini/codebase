import { Module } from "@nestjs/common";

import { FindingSentencesService } from "./finding-sentences.service";

/**
 * Provides `FindingSentencesService`, which puts findings in plain words.
 */
@Module({
  controllers: [],
  exports: [FindingSentencesService],
  imports: [],
  providers: [FindingSentencesService],
})
export class FindingSentencesModule {}
