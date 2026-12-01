import { Module } from "@nestjs/common";

import { PostgresqlPortForwardService } from "./postgresql-port-forward.service";

/**
 * Provides `PostgresqlPortForwardService`, which forwards a project's cluster
 * database to a local port for as long as a transfer needs it.
 */
@Module({
  controllers: [],
  exports: [PostgresqlPortForwardService],
  imports: [],
  providers: [PostgresqlPortForwardService],
})
export class PostgresqlPortForwardModule {}
