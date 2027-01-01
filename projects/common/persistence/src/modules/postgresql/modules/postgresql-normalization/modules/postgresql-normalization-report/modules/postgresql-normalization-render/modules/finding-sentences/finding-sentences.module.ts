import { Module } from "@nestjs/common";

import { PostgresqlNormalizationReferencesModule } from "../../../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.module";

import { FindingSentencesService } from "./finding-sentences.service";

/**
 * Provides `FindingSentencesService`, which puts findings in plain words.
 */
@Module({
  controllers: [],
  exports: [FindingSentencesService],
  imports: [PostgresqlNormalizationReferencesModule],
  providers: [FindingSentencesService],
})
export class FindingSentencesModule {}
