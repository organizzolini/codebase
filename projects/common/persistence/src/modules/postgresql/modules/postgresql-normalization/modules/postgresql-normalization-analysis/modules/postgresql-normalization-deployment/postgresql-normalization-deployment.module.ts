import { Module } from "@nestjs/common";

import { PostgresqlNormalizationReferencesModule } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.module";

import { PostgresqlNormalizationDeploymentService } from "./postgresql-normalization-deployment.service";

/**
 * Provides `PostgresqlNormalizationDeploymentService`, which tells what a deployed database can test of a schema.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationDeploymentService],
  imports: [PostgresqlNormalizationReferencesModule],
  providers: [PostgresqlNormalizationDeploymentService],
})
export class PostgresqlNormalizationDeploymentModule {}
