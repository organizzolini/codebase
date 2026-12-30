import { Module } from "@nestjs/common";

import { PostgresqlCredentialsModule } from "../postgresql-credentials/postgresql-credentials.module";

import { PostgresqlViewsService } from "./postgresql-views.service";

/**
 * Provides PostgresqlViewsService, which finds the views that read a table.
 */
@Module({
  controllers: [],
  exports: [PostgresqlViewsService],
  imports: [PostgresqlCredentialsModule],
  providers: [PostgresqlViewsService],
})
export class PostgresqlViewsModule {}
