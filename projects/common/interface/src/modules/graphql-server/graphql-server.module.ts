import { Module } from "@nestjs/common";

import { GraphqlServerService } from "./graphql-server.service";

/**
 * Provides `GraphqlServerService`, the Relay connection and cursor helpers an
 * API builds its paginated queries from.
 */
@Module({
  controllers: [],
  exports: [GraphqlServerService],
  imports: [],
  providers: [GraphqlServerService],
})
export class GraphqlServerModule {}
