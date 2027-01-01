import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationListsModule } from "./modules/postgresql-normalization-lists/postgresql-normalization-lists.module";
import { PostgresqlNormalizationDependenciesService } from "./postgresql-normalization-dependencies.service";

/**
 * Provides `PostgresqlNormalizationDependenciesService`, which tests the candidates inside one table.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationDependenciesService],
  imports: [
    PostgresqlNormalizationListsModule,
    PostgresqlNormalizationQueryModule,
  ],
  providers: [PostgresqlNormalizationDependenciesService],
})
export class PostgresqlNormalizationDependenciesModule {}
