import { Module } from "@nestjs/common";

import { RenderFormatModule } from "../../../render-format/render-format.module";

import { ChangeProblemsService } from "./change-problems.service";

/**
 * Renders the problems a change report holds.
 */
@Module({
  controllers: [],
  exports: [ChangeProblemsService],
  imports: [RenderFormatModule],
  providers: [ChangeProblemsService],
})
export class ChangeProblemsModule {}
