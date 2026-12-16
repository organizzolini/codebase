import { Module } from "@nestjs/common";

import { CompoundPhaseService } from "./compound-phase.service";

/**
 * Compound phase module: tODO: Document the compoundPhase service.
 */
@Module({
  controllers: [],
  exports: [CompoundPhaseService],
  imports: [],
  providers: [CompoundPhaseService],
})
export class CompoundPhaseModule {}
