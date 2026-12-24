import { Module } from "@nestjs/common";

import { ChangeProblemsModule } from "./modules/change-problems/change-problems.module";
import { ChangeTableModule } from "./modules/change-table/change-table.module";
import { MetricTablesModule } from "./modules/metric-tables/metric-tables.module";
import { SectionFitModule } from "./modules/section-fit/section-fit.module";
import { RenderService } from "./render.service";

/** Renders a codometer change report as a markdown section. */
@Module({
  controllers: [],
  exports: [RenderService],
  imports: [
    ChangeProblemsModule,
    ChangeTableModule,
    MetricTablesModule,
    SectionFitModule,
  ],
  providers: [RenderService],
})
export class RenderModule {}
