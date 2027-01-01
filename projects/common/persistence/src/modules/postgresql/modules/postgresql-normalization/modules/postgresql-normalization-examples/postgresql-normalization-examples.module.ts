import { Module } from "@nestjs/common";

import { PostgresqlTablesModule } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.module";
import { PostgresqlNormalizationQueryModule } from "../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationExamplesService } from "./postgresql-normalization-examples.service";

/**
 * Provides `PostgresqlNormalizationExamplesService`, which shows the rows that keep a dependency from holding.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationExamplesService],
  imports: [PostgresqlNormalizationQueryModule, PostgresqlTablesModule],
  providers: [PostgresqlNormalizationExamplesService],
})
export class PostgresqlNormalizationExamplesModule {}
