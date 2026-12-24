import { Module } from "@nestjs/common";

import { ComparisonModule } from "../../../comparison/comparison.module";
import { RenderFormatModule } from "../../../render-format/render-format.module";

import { MetricTablesService } from "./metric-tables.service";

/**
 * Renders measured metrics as markdown tables.
 */
@Module({
  controllers: [],
  exports: [MetricTablesService],
  imports: [RenderFormatModule, ComparisonModule],
  providers: [MetricTablesService],
})
export class MetricTablesModule {}
