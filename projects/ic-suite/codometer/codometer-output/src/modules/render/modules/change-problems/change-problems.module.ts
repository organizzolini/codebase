import { Module } from "@nestjs/common";

import { RenderFormatService } from "../../render-format.service";

import { ChangeProblemsService } from "./change-problems.service";

/**
 * Renders the problems a change report holds.
 */
@Module({
  controllers: [],
  exports: [ChangeProblemsService],
  imports: [],
  providers: [ChangeProblemsService, RenderFormatService],
})
export class ChangeProblemsModule {}
