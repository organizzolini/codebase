import { Module } from "@nestjs/common";

import { RenderFormatModule } from "../../../render-format/render-format.module";

import { ChangeTableService } from "./change-table.service";

/**
 * Renders the table of what a branch changed.
 */
@Module({
  controllers: [],
  exports: [ChangeTableService],
  imports: [RenderFormatModule],
  providers: [ChangeTableService],
})
export class ChangeTableModule {}
