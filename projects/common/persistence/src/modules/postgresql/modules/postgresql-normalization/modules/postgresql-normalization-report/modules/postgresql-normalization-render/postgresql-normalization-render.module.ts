import { Module } from "@nestjs/common";

import { PostgresqlNormalizationFactsModule } from "../postgresql-normalization-facts/postgresql-normalization-facts.module";

import { FindingSentencesModule } from "./modules/finding-sentences/finding-sentences.module";
import { PostgresqlNormalizationRenderService } from "./postgresql-normalization-render.service";

/**
 * Provides `PostgresqlNormalizationRenderService`, which renders a report for people.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationRenderService],
  imports: [FindingSentencesModule, PostgresqlNormalizationFactsModule],
  providers: [PostgresqlNormalizationRenderService],
})
export class PostgresqlNormalizationRenderModule {}
