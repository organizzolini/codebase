import { Module } from "@nestjs/common";

import { PostgresqlMergeSqlModule } from "../postgresql-merge-sql/postgresql-merge-sql.module";

import { PostgresqlMergeLinksService } from "./postgresql-merge-links.service";

/**
 * Provides `PostgresqlMergeLinksService`, which links a merge's tables
 * through their foreign keys and orders them parents first.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeLinksService],
  imports: [PostgresqlMergeSqlModule],
  providers: [PostgresqlMergeLinksService],
})
export class PostgresqlMergeLinksModule {}
