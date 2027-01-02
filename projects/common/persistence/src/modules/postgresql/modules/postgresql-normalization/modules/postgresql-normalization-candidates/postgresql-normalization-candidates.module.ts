import { Module } from "@nestjs/common";

import { PostgresqlNormalizationReferencesModule } from "./modules/postgresql-normalization-references/postgresql-normalization-references.module";
import { PostgresqlNormalizationCandidatesService } from "./postgresql-normalization-candidates.service";

/**
 * Provides `PostgresqlNormalizationCandidatesService`, which lists what a schema may repeat.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationCandidatesService],
  imports: [PostgresqlNormalizationReferencesModule],
  providers: [PostgresqlNormalizationCandidatesService],
})
export class PostgresqlNormalizationCandidatesModule {}
