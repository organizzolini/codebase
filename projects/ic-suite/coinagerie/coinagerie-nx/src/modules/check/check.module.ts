import { Module } from "@nestjs/common";

import { CheckService } from "./check.service";

/** Provides the planning and settling of check tasks. */
@Module({
  controllers: [],
  exports: [CheckService],
  imports: [],
  providers: [CheckService],
})
export class CheckModule {}
