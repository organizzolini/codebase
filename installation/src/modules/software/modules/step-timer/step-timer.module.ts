import { Module } from "@nestjs/common";

import { StepTimerService } from "./step-timer.service";

/** Provides the service that prints how long each setup step takes. */
@Module({
  controllers: [],
  exports: [StepTimerService],
  imports: [],
  providers: [StepTimerService],
})
export class StepTimerModule {}
