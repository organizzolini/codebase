import { Module } from "@nestjs/common";

import { PostgresqlTablesModule } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.module";
import { PostgresqlNormalizationQueryModule } from "../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationLinksService } from "./postgresql-normalization-links.service";

/**
 * Provides `PostgresqlNormalizationLinksService`, which tests the candidates that follow a foreign key.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationLinksService],
  imports: [PostgresqlNormalizationQueryModule, PostgresqlTablesModule],
  providers: [PostgresqlNormalizationLinksService],
})
export class PostgresqlNormalizationLinksModule {}
