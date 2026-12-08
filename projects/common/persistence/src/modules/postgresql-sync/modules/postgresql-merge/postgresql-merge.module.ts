import { Module } from "@nestjs/common";

import { PostgresqlCredentialsModule } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.module";
import { PostgresqlTablesModule } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.module";

import { PostgresqlMergeReferencesModule } from "./modules/postgresql-merge-references/postgresql-merge-references.module";
import { PostgresqlMergeSqlModule } from "./modules/postgresql-merge-sql/postgresql-merge-sql.module";
import { PostgresqlMergeService } from "./postgresql-merge.service";

/**
 * Provides `PostgresqlMergeService`, which inserts and updates the rows of
 * tables from one database into another without deleting any.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeService],
  imports: [
    PostgresqlCredentialsModule,
    PostgresqlMergeReferencesModule,
    PostgresqlMergeSqlModule,
    PostgresqlTablesModule,
  ],
  providers: [PostgresqlMergeService],
})
export class PostgresqlMergeModule {}
