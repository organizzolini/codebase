import { Module } from "@nestjs/common";

import { ChangeProblemsModule } from "./modules/change-problems/change-problems.module";
import { ChangeTableModule } from "./modules/change-table/change-table.module";
import { MetricTablesModule } from "./modules/metric-tables/metric-tables.module";
import { SectionFitModule } from "./modules/section-fit/section-fit.module";
import { RenderFormatService } from "./render-format.service";
import { RenderService } from "./render.service";

/** Renders a codometer change collection as the body of a report. */
@Module({
  controllers: [],
  exports: [RenderFormatService, RenderService],
  imports: [
    ChangeProblemsModule,
    ChangeTableModule,
    MetricTablesModule,
    SectionFitModule,
  ],
  providers: [RenderFormatService, RenderService],
})
export class RenderModule {}
