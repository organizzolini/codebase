import { Module } from "@nestjs/common";

import { FindingSentencesModule } from "./modules/finding-sentences/finding-sentences.module";
import { PostgresqlNormalizationRenderService } from "./postgresql-normalization-render.service";

/**
 * Provides `PostgresqlNormalizationRenderService`, which renders a report for people.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationRenderService],
  imports: [FindingSentencesModule],
  providers: [PostgresqlNormalizationRenderService],
})
export class PostgresqlNormalizationRenderModule {}
