import { Module } from "@nestjs/common";

import { RenderLimitsService } from "./render-limits.service";

/**
 * NestJS module that renders the resolved limits as a markdown table.
 */
@Module({
  controllers: [],
  exports: [RenderLimitsService],
  imports: [],
  providers: [RenderLimitsService],
})
export class RenderLimitsModule {}
