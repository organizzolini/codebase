import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../postgresql-normalization-query/postgresql-normalization-query.module";

import { FactCountsModule } from "./modules/fact-counts/fact-counts.module";
import { TableDependenciesService } from "./table-dependencies.service";

/**
 * Provides `TableDependenciesService`, which tests the candidates inside one table.
 */
@Module({
  controllers: [],
  exports: [TableDependenciesService],
  imports: [FactCountsModule, PostgresqlNormalizationQueryModule],
  providers: [TableDependenciesService],
})
export class TableDependenciesModule {}
