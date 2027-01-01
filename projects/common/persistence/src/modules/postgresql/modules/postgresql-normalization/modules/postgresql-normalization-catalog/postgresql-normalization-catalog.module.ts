import { Module } from "@nestjs/common";

import { PostgresqlNormalizationCatalogService } from "./postgresql-normalization-catalog.service";

/**
 * Provides `PostgresqlNormalizationCatalogService`, which reads the tables, keys, and columns of schemas.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationCatalogService],
  imports: [],
  providers: [PostgresqlNormalizationCatalogService],
})
export class PostgresqlNormalizationCatalogModule {}
