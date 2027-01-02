import { Module } from "@nestjs/common";

import { PostgresqlNormalizationFactsModule } from "../postgresql-normalization-facts/postgresql-normalization-facts.module";

import { PostgresqlNormalizationFormService } from "./postgresql-normalization-form.service";

/**
 * Provides `PostgresqlNormalizationFormService`, which names the normal form of a table.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationFormService],
  imports: [PostgresqlNormalizationFactsModule],
  providers: [PostgresqlNormalizationFormService],
})
export class PostgresqlNormalizationFormModule {}
