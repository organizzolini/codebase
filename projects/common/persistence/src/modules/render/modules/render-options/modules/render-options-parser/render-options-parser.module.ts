import { Module } from "@nestjs/common";

import { PostgresqlCredentialsModule } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.module";

import { RenderOptionsParserService } from "./render-options-parser.service";

/**
 * Provides RenderOptionsParserService, which parses the flags every graph
 * command shares.
 */
@Module({
  controllers: [],
  exports: [RenderOptionsParserService],
  imports: [PostgresqlCredentialsModule],
  providers: [RenderOptionsParserService],
})
export class RenderOptionsParserModule {}
