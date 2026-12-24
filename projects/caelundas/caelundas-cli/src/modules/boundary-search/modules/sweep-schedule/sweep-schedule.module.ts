import { Module } from "@nestjs/common";

import { SweepScheduleService } from "./sweep-schedule.service";

/**
 * Decides which of its subjects a sweep checks at each minute.
 */
@Module({
  controllers: [],
  exports: [SweepScheduleService],
  imports: [],
  providers: [SweepScheduleService],
})
export class SweepScheduleModule {}
