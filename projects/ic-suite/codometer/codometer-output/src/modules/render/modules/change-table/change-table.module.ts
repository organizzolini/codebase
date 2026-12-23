import { Module } from "@nestjs/common";

import { RenderFormatService } from "../../render-format.service";

import { ChangeTableService } from "./change-table.service";

/**
 * Renders the table of what a branch changed.
 */
@Module({
  controllers: [],
  exports: [ChangeTableService],
  imports: [],
  providers: [ChangeTableService, RenderFormatService],
})
export class ChangeTableModule {}
