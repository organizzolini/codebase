import { Module } from "@nestjs/common";

import { PostgresqlNormalizationDeploymentModule } from "./modules/postgresql-normalization-candidates/modules/postgresql-normalization-deployment/postgresql-normalization-deployment.module";
import { PostgresqlNormalizationCandidatesModule } from "./modules/postgresql-normalization-candidates/postgresql-normalization-candidates.module";
import { PostgresqlNormalizationCatalogModule } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.module";
import { PostgresqlNormalizationDependenciesModule } from "./modules/postgresql-normalization-dependencies/postgresql-normalization-dependencies.module";
import { PostgresqlNormalizationExamplesModule } from "./modules/postgresql-normalization-examples/postgresql-normalization-examples.module";
import { PostgresqlNormalizationLinksModule } from "./modules/postgresql-normalization-links/postgresql-normalization-links.module";
import { PostgresqlNormalizationQueryModule } from "./modules/postgresql-normalization-query/postgresql-normalization-query.module";
import { PostgresqlNormalizationRecordModule } from "./modules/postgresql-normalization-report/modules/postgresql-normalization-record/postgresql-normalization-record.module";
import { PostgresqlNormalizationReportModule } from "./modules/postgresql-normalization-report/postgresql-normalization-report.module";
import { PostgresqlNormalizationSourcesModule } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.module";
import { PostgresqlNormalizationCommand } from "./postgresql-normalization.command";
import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

/**
 * Registers the `postgresql-normalization` command, which reports how far a database is normalized.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationCommand, PostgresqlNormalizationService],
  imports: [
    PostgresqlNormalizationCandidatesModule,
    PostgresqlNormalizationCatalogModule,
    PostgresqlNormalizationDependenciesModule,
    PostgresqlNormalizationDeploymentModule,
    PostgresqlNormalizationExamplesModule,
    PostgresqlNormalizationLinksModule,
    PostgresqlNormalizationQueryModule,
    PostgresqlNormalizationRecordModule,
    PostgresqlNormalizationReportModule,
    PostgresqlNormalizationSourcesModule,
  ],
  providers: [PostgresqlNormalizationCommand, PostgresqlNormalizationService],
})
export class PostgresqlNormalizationModule {}
