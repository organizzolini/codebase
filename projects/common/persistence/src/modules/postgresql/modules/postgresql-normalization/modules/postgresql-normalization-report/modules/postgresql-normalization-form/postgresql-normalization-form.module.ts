import { Module } from "@nestjs/common";

import { PostgresqlNormalizationFormService } from "./postgresql-normalization-form.service";

/**
 * Provides `PostgresqlNormalizationFormService`, which names the normal form of a table.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationFormService],
  imports: [],
  providers: [PostgresqlNormalizationFormService],
})
export class PostgresqlNormalizationFormModule {}
