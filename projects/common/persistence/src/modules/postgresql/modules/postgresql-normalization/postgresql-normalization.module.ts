import { Module } from "@nestjs/common";

import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

/**
 * Provides `PostgresqlNormalizationService`, which reports how far a database is normalized.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationService],
  imports: [],
  providers: [PostgresqlNormalizationService],
})
export class PostgresqlNormalizationModule {}
