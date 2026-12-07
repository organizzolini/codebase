import { Module } from "@nestjs/common";

import { RenderOptionsSqlModule } from "../render-options-sql/render-options-sql.module";

import { RenderOptionsColumnsService } from "./render-options-columns.service";

/**
 * Provides RenderOptionsColumnsService, which resolves an entity's columns and
 * checks filters and sort keys against them.
 */
@Module({
  controllers: [],
  exports: [RenderOptionsColumnsService],
  imports: [RenderOptionsSqlModule],
  providers: [RenderOptionsColumnsService],
})
export class RenderOptionsColumnsModule {}
