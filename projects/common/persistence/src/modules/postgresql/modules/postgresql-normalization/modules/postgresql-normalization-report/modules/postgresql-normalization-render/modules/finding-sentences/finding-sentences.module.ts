import { Module } from "@nestjs/common";

import { PostgresqlNormalizationFactsModule } from "../../../postgresql-normalization-facts/postgresql-normalization-facts.module";

import { FindingSentencesService } from "./finding-sentences.service";

/**
 * Provides `FindingSentencesService`, which puts findings in plain words.
 */
@Module({
  controllers: [],
  exports: [FindingSentencesService],
  imports: [PostgresqlNormalizationFactsModule],
  providers: [FindingSentencesService],
})
export class FindingSentencesModule {}
