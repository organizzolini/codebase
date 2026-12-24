import { Module } from "@nestjs/common";

import { PostgresqlCredentialsModule } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.module";

import { PostgresqlMergeCatalogModule } from "./modules/postgresql-merge-catalog/postgresql-merge-catalog.module";
import { PostgresqlMergeLimitsModule } from "./modules/postgresql-merge-limits/postgresql-merge-limits.module";
import { PostgresqlMergeLinksModule } from "./modules/postgresql-merge-links/postgresql-merge-links.module";
import { PostgresqlMergeRowsModule } from "./modules/postgresql-merge-rows/postgresql-merge-rows.module";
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
    PostgresqlMergeCatalogModule,
    PostgresqlMergeLimitsModule,
    PostgresqlMergeLinksModule,
    PostgresqlMergeRowsModule,
  ],
  providers: [PostgresqlMergeService],
})
export class PostgresqlMergeModule {}
