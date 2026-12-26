import { Module } from "@nestjs/common";

import { PostgresqlConnectionService } from "./postgresql-connection.service";

/** Provides the connection settings and view refresh of Postgres databases. */
@Module({
  controllers: [],
  exports: [PostgresqlConnectionService],
  imports: [],
  providers: [PostgresqlConnectionService],
})
export class PostgresqlConnectionModule {}
