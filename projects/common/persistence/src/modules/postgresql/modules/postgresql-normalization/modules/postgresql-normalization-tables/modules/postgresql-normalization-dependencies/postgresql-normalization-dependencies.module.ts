import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationCountsModule } from "./modules/postgresql-normalization-counts/postgresql-normalization-counts.module";
import { PostgresqlNormalizationDependenciesService } from "./postgresql-normalization-dependencies.service";

/**
 * Provides `PostgresqlNormalizationDependenciesService`, which tests the candidates inside one table.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationDependenciesService],
  imports: [
    PostgresqlNormalizationCountsModule,
    PostgresqlNormalizationQueryModule,
  ],
  providers: [PostgresqlNormalizationDependenciesService],
})
export class PostgresqlNormalizationDependenciesModule {}
