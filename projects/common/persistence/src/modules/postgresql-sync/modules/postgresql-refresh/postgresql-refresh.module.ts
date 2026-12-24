import { Module } from "@nestjs/common";

import { PostgresqlUtilitiesModule } from "../../../postgresql-utilities/postgresql-utilities.module";

import { PostgresqlRefreshService } from "./postgresql-refresh.service";

/**
 * Provides `PostgresqlRefreshService`, which refreshes a schema's materialized
 * views in dependency order.
 */
@Module({
  controllers: [],
  exports: [PostgresqlRefreshService],
  imports: [PostgresqlUtilitiesModule],
  providers: [PostgresqlRefreshService],
})
export class PostgresqlRefreshModule {}
