import { Module } from "@nestjs/common";

import { CalendarModule } from "../../../../../calendar/calendar.module";

import { LunarApsidesService } from "./lunar-apsides.service";

/**
 * NestJS module providing LunarApsidesService. Exports {@link LunarApsidesService}.
 */
@Module({
  controllers: [],
  exports: [LunarApsidesService],
  imports: [CalendarModule],
  providers: [LunarApsidesService],
})
export class LunarApsidesModule {}
