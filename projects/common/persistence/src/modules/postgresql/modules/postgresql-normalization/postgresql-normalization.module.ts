import { Module } from "@nestjs/common";

import { PostgresqlCredentialsModule } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.module";
import { PostgresqlContainerModule } from "../postgresql-container/postgresql-container.module";

import { PostgresqlNormalizationCandidatesModule } from "./modules/postgresql-normalization-candidates/postgresql-normalization-candidates.module";
import { PostgresqlNormalizationCatalogModule } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.module";
import { PostgresqlNormalizationDependenciesModule } from "./modules/postgresql-normalization-dependencies/postgresql-normalization-dependencies.module";
import { PostgresqlNormalizationExamplesModule } from "./modules/postgresql-normalization-examples/postgresql-normalization-examples.module";
import { PostgresqlNormalizationLinksModule } from "./modules/postgresql-normalization-links/postgresql-normalization-links.module";
import { PostgresqlNormalizationQueryModule } from "./modules/postgresql-normalization-query/postgresql-normalization-query.module";
import { PostgresqlNormalizationReportModule } from "./modules/postgresql-normalization-report/postgresql-normalization-report.module";
import { PostgresqlNormalizationCommand } from "./postgresql-normalization.command";
import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

/**
 * Registers the `postgresql-normalization` command, which reports how far a running database is normalized.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationCommand, PostgresqlNormalizationService],
  imports: [
    PostgresqlContainerModule,
    PostgresqlCredentialsModule,
    PostgresqlNormalizationCandidatesModule,
    PostgresqlNormalizationCatalogModule,
    PostgresqlNormalizationDependenciesModule,
    PostgresqlNormalizationExamplesModule,
    PostgresqlNormalizationLinksModule,
    PostgresqlNormalizationQueryModule,
    PostgresqlNormalizationReportModule,
  ],
  providers: [PostgresqlNormalizationCommand, PostgresqlNormalizationService],
})
export class PostgresqlNormalizationModule {}
