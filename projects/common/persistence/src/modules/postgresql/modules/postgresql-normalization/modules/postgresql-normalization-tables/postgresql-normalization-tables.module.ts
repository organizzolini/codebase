import { Module } from "@nestjs/common";

import { PostgresqlNormalizationDependenciesModule } from "./modules/postgresql-normalization-dependencies/postgresql-normalization-dependencies.module";
import { PostgresqlNormalizationJoinsModule } from "./modules/postgresql-normalization-joins/postgresql-normalization-joins.module";
import { PostgresqlNormalizationLinksModule } from "./modules/postgresql-normalization-links/postgresql-normalization-links.module";
import { PostgresqlNormalizationQueryModule } from "./modules/postgresql-normalization-query/postgresql-normalization-query.module";
import { PostgresqlNormalizationTablesService } from "./postgresql-normalization-tables.service";

/**
 * Provides `PostgresqlNormalizationTablesService`, which tests the candidates of one table after another.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationTablesService],
  imports: [
    PostgresqlNormalizationDependenciesModule,
    PostgresqlNormalizationJoinsModule,
    PostgresqlNormalizationLinksModule,
    PostgresqlNormalizationQueryModule,
  ],
  providers: [PostgresqlNormalizationTablesService],
})
export class PostgresqlNormalizationTablesModule {}
