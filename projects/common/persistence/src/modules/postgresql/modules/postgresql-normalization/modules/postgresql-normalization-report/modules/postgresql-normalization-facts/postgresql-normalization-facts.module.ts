import { Module } from "@nestjs/common";

import { PostgresqlNormalizationReferencesModule } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.module";

import { PostgresqlNormalizationFactsService } from "./postgresql-normalization-facts.service";

/**
 * Provides `PostgresqlNormalizationFactsService`, which joins the findings that state one fact.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationFactsService],
  imports: [PostgresqlNormalizationReferencesModule],
  providers: [PostgresqlNormalizationFactsService],
})
export class PostgresqlNormalizationFactsModule {}
