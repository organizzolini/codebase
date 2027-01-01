import { Module } from "@nestjs/common";

import { ExecutionModule } from "@codebase/processes";

import { PostgresqlPortForwardModule } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.module";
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
    PostgresqlPortForwardModule,
  ],
  providers: [PostgresqlNormalizationSourcesService],
})
export class PostgresqlNormalizationSourcesModule {}
