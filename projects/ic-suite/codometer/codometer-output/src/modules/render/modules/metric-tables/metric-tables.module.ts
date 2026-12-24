import { Module } from "@nestjs/common";

import { RenderFormatModule } from "../../../render-format/render-format.module";

import { MetricTablesService } from "./metric-tables.service";
import { ComparisonModule } from "./modules/comparison/comparison.module";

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
