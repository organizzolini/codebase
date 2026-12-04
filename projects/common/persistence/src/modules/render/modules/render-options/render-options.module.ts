import { Module } from "@nestjs/common";

import { PostgresqlCredentialsModule } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.module";

import { RenderOptionsColumnsModule } from "./modules/render-options-columns/render-options-columns.module";
import { RenderOptionsParserModule } from "./modules/render-options-parser/render-options-parser.module";
import { RenderOptionsSqlModule } from "./modules/render-options-sql/render-options-sql.module";
import { RenderOptionsService } from "./render-options.service";

/**
 * Registers the RenderOptionsService, which validates the connection, entity,
 * table, and cap options every graph command shares before anything connects,
 * and re-exports the services that resolve columns and build SQL.
 */
@Module({
  controllers: [],
  exports: [
    RenderOptionsColumnsModule,
    RenderOptionsParserModule,
    RenderOptionsService,
    RenderOptionsSqlModule,
  ],
  imports: [
    PostgresqlCredentialsModule,
    RenderOptionsColumnsModule,
    RenderOptionsParserModule,
    RenderOptionsSqlModule,
  ],
  providers: [RenderOptionsService],
})
export class RenderOptionsModule {}
