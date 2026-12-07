import { Module } from "@nestjs/common";

import { PostgresqlCredentialsModule } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.module";
import { PostgresqlTablesModule } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.module";

import { PostgresqlMergeService } from "./postgresql-merge.service";

/**
 * Provides `PostgresqlMergeService`, which inserts and updates the rows of
 * tables from one database into another without deleting any.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeService],
  imports: [PostgresqlCredentialsModule, PostgresqlTablesModule],
  providers: [PostgresqlMergeService],
})
export class PostgresqlMergeModule {}
