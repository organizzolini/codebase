import { Module } from "@nestjs/common";

import { PostgresqlNormalizationCandidatesModule } from "../postgresql-normalization-candidates/postgresql-normalization-candidates.module";
import { PostgresqlNormalizationSourcesModule } from "../postgresql-normalization-sources/postgresql-normalization-sources.module";
import { PostgresqlNormalizationTablesModule } from "../postgresql-normalization-tables/postgresql-normalization-tables.module";

import { PostgresqlNormalizationCatalogModule } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.module";
import { PostgresqlNormalizationAnalysisService } from "./postgresql-normalization-analysis.service";

/**
 * Provides `PostgresqlNormalizationAnalysisService`, which finds how far a schema is normalized.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationAnalysisService],
  imports: [
    PostgresqlNormalizationCandidatesModule,
    PostgresqlNormalizationCatalogModule,
    PostgresqlNormalizationSourcesModule,
    PostgresqlNormalizationTablesModule,
  ],
  providers: [PostgresqlNormalizationAnalysisService],
})
export class PostgresqlNormalizationAnalysisModule {}
