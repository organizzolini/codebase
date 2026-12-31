import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { GraphqlClientModule } from "./modules/graphql-client/graphql-client.module";
import { GraphqlSchemaModule } from "./modules/graphql-schema/graphql-schema.module";
import { GraphqlServerModule } from "./modules/graphql-server/graphql-server.module";

/**
 * Root NestJS application module, named for the project: `InterfaceModule`.
 */
@Module({
  imports: [
    DiscoveryModule,
    GraphqlClientModule,
    GraphqlSchemaModule,
    GraphqlServerModule,
    LoggerModule,
  ],
})
export class InterfaceModule {}
