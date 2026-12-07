import { Module } from "@nestjs/common";

import { PostgresqlCredentialsService } from "./postgresql-credentials.service";

/**
 * Provides PostgresqlCredentialsService, which parses connection URIs and masks
 * credentials in anything logged.
 */
@Module({
  controllers: [],
  exports: [PostgresqlCredentialsService],
  imports: [],
  providers: [PostgresqlCredentialsService],
})
export class PostgresqlCredentialsModule {}
