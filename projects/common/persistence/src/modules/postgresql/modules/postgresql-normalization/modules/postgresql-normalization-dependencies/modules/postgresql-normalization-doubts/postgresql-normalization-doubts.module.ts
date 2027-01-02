import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../../../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationDoubtsService } from "./postgresql-normalization-doubts.service";

/**
 * Provides `PostgresqlNormalizationDoubtsService`, which tells why a dependency may be no rule.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationDoubtsService],
  imports: [PostgresqlNormalizationQueryModule],
  providers: [PostgresqlNormalizationDoubtsService],
})
export class PostgresqlNormalizationDoubtsModule {}
