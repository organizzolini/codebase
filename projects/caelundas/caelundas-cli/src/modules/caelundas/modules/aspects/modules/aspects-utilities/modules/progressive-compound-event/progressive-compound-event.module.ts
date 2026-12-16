import { Module } from "@nestjs/common";

import { ProgressiveCompoundEventService } from "./progressive-compound-event.service";

/**
 * Progressive compound event module: provides the event formatting behind compound spans.
 */
@Module({
  controllers: [],
  exports: [ProgressiveCompoundEventService],
  imports: [],
  providers: [ProgressiveCompoundEventService],
})
export class ProgressiveCompoundEventModule {}
