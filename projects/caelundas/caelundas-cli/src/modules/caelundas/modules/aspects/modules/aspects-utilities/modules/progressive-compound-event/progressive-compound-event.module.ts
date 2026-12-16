import { Module } from "@nestjs/common";

import { ProgressiveCompoundEventService } from "./progressive-compound-event.service";

/**
 * Progressive compound event module: tODO: Document the progressiveCompoundEvent service.
 */
@Module({
  controllers: [],
  exports: [ProgressiveCompoundEventService],
  imports: [],
  providers: [ProgressiveCompoundEventService],
})
export class ProgressiveCompoundEventModule {}
