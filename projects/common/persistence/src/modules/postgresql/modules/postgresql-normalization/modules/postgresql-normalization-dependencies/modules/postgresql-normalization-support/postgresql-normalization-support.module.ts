import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../../../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationSupportService } from "./postgresql-normalization-support.service";

/**
 * Provides `PostgresqlNormalizationSupportService`, which tells how often determinants repeat.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationSupportService],
  imports: [PostgresqlNormalizationQueryModule],
  providers: [PostgresqlNormalizationSupportService],
})
export class PostgresqlNormalizationSupportModule {}
