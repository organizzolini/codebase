import { Module } from "@nestjs/common";

import { PostgresqlNormalizationCandidatesService } from "./postgresql-normalization-candidates.service";

/**
 * Provides `PostgresqlNormalizationCandidatesService`, which lists what a schema may repeat.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationCandidatesService],
  imports: [],
  providers: [PostgresqlNormalizationCandidatesService],
})
export class PostgresqlNormalizationCandidatesModule {}
