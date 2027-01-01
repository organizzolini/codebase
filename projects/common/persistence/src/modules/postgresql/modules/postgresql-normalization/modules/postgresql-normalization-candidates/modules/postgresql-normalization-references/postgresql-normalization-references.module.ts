import { Module } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "./postgresql-normalization-references.service";

/**
 * Provides `PostgresqlNormalizationReferencesService`, which lists what a table may repeat of the ones it is linked to.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationReferencesService],
  imports: [],
  providers: [PostgresqlNormalizationReferencesService],
})
export class PostgresqlNormalizationReferencesModule {}
