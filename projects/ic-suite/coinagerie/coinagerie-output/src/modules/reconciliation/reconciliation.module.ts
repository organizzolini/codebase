import { Module } from "@nestjs/common";

import { ReconciliationService } from "./reconciliation.service";

/**
 * Provides the reconciliation of a glossary with the code's vocabulary.
 */
@Module({
  controllers: [],
  exports: [ReconciliationService],
  imports: [],
  providers: [ReconciliationService],
})
export class ReconciliationModule {}
