import { Module } from "@nestjs/common";

import { ExecutionModule } from "@codebase/processes";

import { PostgresqlCredentialsModule } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.module";
import { PostgresqlContainerModule } from "../../../postgresql-container/postgresql-container.module";

import { PostgresqlNormalizationSourcesService } from "./postgresql-normalization-sources.service";

/**
 * Opens the databases that the normalization report reads.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationSourcesService],
  imports: [
    ExecutionModule,
    PostgresqlContainerModule,
    PostgresqlCredentialsModule,
  ],
  providers: [PostgresqlNormalizationSourcesService],
})
export class PostgresqlNormalizationSourcesModule {}
