import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { FactsService } from "./facts.service";

/**
 * Provides the service that refreshes the facts.
 */
@Module({
  controllers: [],
  exports: [FactsService],
  imports: [CaelundasDatabaseModule],
  providers: [FactsService],
})
export class FactsModule {}
