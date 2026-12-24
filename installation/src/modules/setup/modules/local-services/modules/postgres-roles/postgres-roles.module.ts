import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PostgresRolesService } from "./postgres-roles.service";

/** Checks that the local Postgres has a role for each project. */
@Module({
  controllers: [],
  exports: [PostgresRolesService],
  imports: [ProcessesModule],
  providers: [PostgresRolesService],
})
export class PostgresRolesModule {}
