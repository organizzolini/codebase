import { Module } from "@nestjs/common";

import { PostgresqlErdSectionsModule } from "../postgresql-erd-sections/postgresql-erd-sections.module";

import { PostgresqlErdRenderService } from "./postgresql-erd-render.service";

/**
 * TODO: Document the postgresqlErdRender module.
 */
@Module({
  controllers: [],
  exports: [PostgresqlErdRenderService],
  imports: [PostgresqlErdSectionsModule],
  providers: [PostgresqlErdRenderService],
})
export class PostgresqlErdRenderModule {}
