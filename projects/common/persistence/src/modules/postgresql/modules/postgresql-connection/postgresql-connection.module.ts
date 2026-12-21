import { Module } from "@nestjs/common";

import { PostgresqlConnectionService } from "./postgresql-connection.service";

/** Provides connection and environment lookup helpers for Postgres databases. */
@Module({
  controllers: [],
  exports: [PostgresqlConnectionService],
  imports: [],
  providers: [PostgresqlConnectionService],
})
export class PostgresqlConnectionModule {}
