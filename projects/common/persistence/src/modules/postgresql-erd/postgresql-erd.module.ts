import { Module } from "@nestjs/common";

import { PostgresqlErdModelModule } from "./modules/postgresql-erd-model/postgresql-erd-model.module";
import { PostgresqlErdRenderModule } from "./modules/postgresql-erd-render/postgresql-erd-render.module";
import { PostgresqlErdCommand } from "./postgresql-erd.command";

/** Exposes the ERD model reader and command through NestJS dependency injection. */
@Module({
  controllers: [],
  exports: [PostgresqlErdCommand, PostgresqlErdModelModule],
  imports: [PostgresqlErdModelModule, PostgresqlErdRenderModule],
  providers: [PostgresqlErdCommand],
})
export class PostgresqlErdModule {}
