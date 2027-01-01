import { Module } from "@nestjs/common";

import { PostgresqlContainerService } from "./postgresql-container.service";

/**
 * Provides the throwaway Postgres container to commands.
 */
@Module({
  controllers: [],
  exports: [PostgresqlContainerService],
  imports: [],
  providers: [PostgresqlContainerService],
})
export class PostgresqlContainerModule {}
