import { Module } from "@nestjs/common";

import { PostgresqlMergeSqlModule } from "../postgresql-merge-sql/postgresql-merge-sql.module";

import { PostgresqlMergeReferencesService } from "./postgresql-merge-references.service";

/**
 * Provides `PostgresqlMergeReferencesService`, which links a merge's tables
 * through their foreign keys and writes their rows.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeReferencesService],
  imports: [PostgresqlMergeSqlModule],
  providers: [PostgresqlMergeReferencesService],
})
export class PostgresqlMergeReferencesModule {}
