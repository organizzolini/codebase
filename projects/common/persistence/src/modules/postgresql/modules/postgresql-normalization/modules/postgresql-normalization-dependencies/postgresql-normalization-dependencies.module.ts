import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationDoubtsModule } from "./modules/postgresql-normalization-doubts/postgresql-normalization-doubts.module";
import { PostgresqlNormalizationListsModule } from "./modules/postgresql-normalization-lists/postgresql-normalization-lists.module";
import { PostgresqlNormalizationMeasureModule } from "./modules/postgresql-normalization-measure/postgresql-normalization-measure.module";
import { PostgresqlNormalizationSupportModule } from "./modules/postgresql-normalization-support/postgresql-normalization-support.module";
import { PostgresqlNormalizationDependenciesService } from "./postgresql-normalization-dependencies.service";

/**
 * Provides `PostgresqlNormalizationDependenciesService`, which tests the candidates inside one table.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationDependenciesService],
  imports: [
    PostgresqlNormalizationDoubtsModule,
    PostgresqlNormalizationListsModule,
    PostgresqlNormalizationMeasureModule,
    PostgresqlNormalizationQueryModule,
    PostgresqlNormalizationSupportModule,
  ],
  providers: [PostgresqlNormalizationDependenciesService],
})
export class PostgresqlNormalizationDependenciesModule {}
