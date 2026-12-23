import { Module } from "@nestjs/common";

import { ComparisonModule } from "../../../comparison/comparison.module";
import { RenderFormatService } from "../../render-format.service";

import { MetricTablesService } from "./metric-tables.service";

/**
 * Renders measured metrics as markdown tables.
 */
@Module({
  controllers: [],
  exports: [MetricTablesService],
  imports: [ComparisonModule],
  providers: [MetricTablesService, RenderFormatService],
})
export class MetricTablesModule {}
