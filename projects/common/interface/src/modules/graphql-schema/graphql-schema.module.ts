import { Module } from "@nestjs/common";

import { GraphqlSchemaCommand } from "./graphql-schema.command";
import { GraphqlSchemaService } from "./graphql-schema.service";

/** Provides the command that writes or checks an API's GraphQL schema file. */
@Module({
  controllers: [],
  exports: [GraphqlSchemaCommand, GraphqlSchemaService],
  imports: [],
  providers: [GraphqlSchemaCommand, GraphqlSchemaService],
})
export class GraphqlSchemaModule {}
