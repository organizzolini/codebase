import { Module } from "@nestjs/common";

import { PostgresqlUtilitiesModule } from "../../../postgresql-utilities/postgresql-utilities.module";
import { PostgresqlMergeModule } from "../postgresql-merge/postgresql-merge.module";
import { PostgresqlPortForwardModule } from "../postgresql-port-forward/postgresql-port-forward.module";
import { PostgresqlRefreshModule } from "../postgresql-refresh/postgresql-refresh.module";

import { PostgresqlTransferService } from "./postgresql-transfer.service";

/**
 * Provides `PostgresqlTransferService`, which moves a project's tables from
 * one of its databases to another, local or in the cluster.
 */
@Module({
  controllers: [],
  exports: [PostgresqlTransferService],
  imports: [
    PostgresqlMergeModule,
    PostgresqlPortForwardModule,
    PostgresqlRefreshModule,
    PostgresqlUtilitiesModule,
  ],
  providers: [PostgresqlTransferService],
})
export class PostgresqlTransferModule {}
