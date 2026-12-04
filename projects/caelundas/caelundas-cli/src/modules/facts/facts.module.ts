import { Module } from "@nestjs/common";

import { FactsService } from "./facts.service";

/**
 * Provides the service that refreshes the facts.
 */
@Module({
  controllers: [],
  exports: [FactsService],
  imports: [],
  providers: [FactsService],
})
export class FactsModule {}
