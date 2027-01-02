import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../../../postgresql-normalization-query/postgresql-normalization-query.module";

import { FactCountsService } from "./fact-counts.service";

/**
 * Provides `FactCountsService`, which reads what the rows show of dependencies.
 */
@Module({
  controllers: [],
  exports: [FactCountsService],
  imports: [PostgresqlNormalizationQueryModule],
  providers: [FactCountsService],
})
export class FactCountsModule {}
