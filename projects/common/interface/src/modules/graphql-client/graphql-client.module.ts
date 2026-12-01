import { Module } from "@nestjs/common";

import { GraphqlClientService } from "./graphql-client.service";

/**
 * Provides `GraphqlClientService`, the code generator configuration a web
 * client shares, for a Nest provider that builds it. The `./client` entry
 * imports neither this module nor Nest.
 */
@Module({
  controllers: [],
  exports: [GraphqlClientService],
  imports: [],
  providers: [GraphqlClientService],
})
export class GraphqlClientModule {}
