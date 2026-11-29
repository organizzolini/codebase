import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SchemaCommand } from "./schema.command";
import { SchemaService } from "./schema.service";

/** Provides the command that prints, writes, or checks the API's GraphQL schema. */
@Module({
  controllers: [],
  exports: [SchemaCommand, SchemaService],
  imports: [LoggerModule],
  providers: [SchemaCommand, SchemaService],
})
export class SchemaModule {}
