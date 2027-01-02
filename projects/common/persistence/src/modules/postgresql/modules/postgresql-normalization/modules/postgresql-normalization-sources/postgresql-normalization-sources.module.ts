import { Module } from "@nestjs/common";

import { PostgresqlCredentialsModule } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.module";

import { PostgresqlNormalizationSourcesService } from "./postgresql-normalization-sources.service";

/**
 * Opens the databases that the normalization report reads.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationSourcesService],
  imports: [PostgresqlCredentialsModule],
  providers: [PostgresqlNormalizationSourcesService],
})
export class PostgresqlNormalizationSourcesModule {}
