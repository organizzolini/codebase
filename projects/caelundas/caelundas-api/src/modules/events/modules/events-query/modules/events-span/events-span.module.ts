import { Module } from "@nestjs/common";

import { EventsSpanService } from "./events-span.service";

/**
 * Events span module: compiles a read's zone and the span its events are
 * measured over.
 */
@Module({
  controllers: [],
  exports: [EventsSpanService],
  imports: [],
  providers: [EventsSpanService],
})
export class EventsSpanModule {}
