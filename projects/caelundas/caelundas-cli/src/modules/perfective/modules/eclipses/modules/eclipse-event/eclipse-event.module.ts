import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";

import { EclipseEventService } from "./eclipse-event.service";

/**
 * Eclipse event module: builds eclipse calendar events and progressive duration events.
 */
@Module({
  controllers: [],
  exports: [EclipseEventService],
  imports: [ProgressiveUtilitiesModule],
  providers: [EclipseEventService],
})
export class EclipseEventModule {}
