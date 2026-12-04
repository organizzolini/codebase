import { Module } from "@nestjs/common";

import { PostgresqlErdRenderModule } from "./modules/postgresql-erd-render/postgresql-erd-render.module";
import { PostgresqlErdCommand } from "./postgresql-erd.command";
import { PostgresqlErdService } from "./postgresql-erd.service";

/** Exposes the ERD model reader and command through NestJS dependency injection. */
@Module({
  controllers: [],
  exports: [PostgresqlErdCommand, PostgresqlErdService],
  imports: [PostgresqlErdRenderModule],
  providers: [PostgresqlErdCommand, PostgresqlErdService],
})
export class PostgresqlErdModule {}
