import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../../../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationListsService } from "./postgresql-normalization-lists.service";

/**
 * Provides `PostgresqlNormalizationListsService`, which tests lists for every pairing.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationListsService],
  imports: [PostgresqlNormalizationQueryModule],
  providers: [PostgresqlNormalizationListsService],
})
export class PostgresqlNormalizationListsModule {}
