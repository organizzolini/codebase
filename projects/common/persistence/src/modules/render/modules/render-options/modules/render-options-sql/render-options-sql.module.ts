import { Module } from "@nestjs/common";

import { RenderOptionsSqlService } from "./render-options-sql.service";

/**
 * Provides RenderOptionsSqlService, which builds the filter, sort, and paging
 * SQL of a graph command.
 */
@Module({
  controllers: [],
  exports: [RenderOptionsSqlService],
  imports: [],
  providers: [RenderOptionsSqlService],
})
export class RenderOptionsSqlModule {}
