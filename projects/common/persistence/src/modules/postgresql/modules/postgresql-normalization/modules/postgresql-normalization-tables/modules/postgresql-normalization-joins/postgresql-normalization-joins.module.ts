import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationJoinsService } from "./postgresql-normalization-joins.service";

/**
 * Provides `PostgresqlNormalizationJoinsService`, which tests whether a table is a join of smaller ones.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationJoinsService],
  imports: [PostgresqlNormalizationQueryModule],
  providers: [PostgresqlNormalizationJoinsService],
})
export class PostgresqlNormalizationJoinsModule {}
