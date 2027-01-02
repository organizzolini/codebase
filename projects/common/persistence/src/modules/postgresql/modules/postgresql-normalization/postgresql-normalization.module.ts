import { Module } from "@nestjs/common";

import { PostgresqlNormalizationCandidatesModule } from "./modules/postgresql-normalization-candidates/postgresql-normalization-candidates.module";
import { PostgresqlNormalizationSourcesModule } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.module";
import { PostgresqlNormalizationTablesModule } from "./modules/postgresql-normalization-tables/postgresql-normalization-tables.module";

import { PostgresqlNormalizationCatalogModule } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.module";
import { PostgresqlNormalizationDeploymentModule } from "./modules/postgresql-normalization-catalog/modules/postgresql-normalization-deployment/postgresql-normalization-deployment.module";
import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

/**
 * Provides `PostgresqlNormalizationService`, which finds how far a schema is normalized.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationService],
  imports: [
    PostgresqlNormalizationCandidatesModule,
    PostgresqlNormalizationCatalogModule,
    PostgresqlNormalizationDeploymentModule,
    PostgresqlNormalizationSourcesModule,
    PostgresqlNormalizationTablesModule,
  ],
  providers: [PostgresqlNormalizationService],
})
export class PostgresqlNormalizationModule {}
