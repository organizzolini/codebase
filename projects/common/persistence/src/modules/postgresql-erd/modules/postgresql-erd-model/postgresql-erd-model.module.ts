import { Module } from "@nestjs/common";

import { PostgresqlErdModelService } from "./postgresql-erd-model.service";

/** Exposes the TypeORM entity metadata ERD model reader through NestJS dependency injection. */
@Module({
  controllers: [],
  exports: [PostgresqlErdModelService],
  imports: [],
  providers: [PostgresqlErdModelService],
})
export class PostgresqlErdModelModule {}
