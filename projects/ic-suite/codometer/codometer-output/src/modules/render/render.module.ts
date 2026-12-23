import { Module } from "@nestjs/common";

import { ChangeProblemsModule } from "./modules/change-problems/change-problems.module";
import { ChangeTableModule } from "./modules/change-table/change-table.module";
import { ProjectMetricsModule } from "./modules/project-metrics/project-metrics.module";
import { SectionBudgetModule } from "./modules/section-budget/section-budget.module";
import { RenderFormatService } from "./render-format.service";
import { RenderService } from "./render.service";

/** Renders a codometer change collection as the body of a report. */
@Module({
  controllers: [],
  exports: [RenderFormatService, RenderService],
  imports: [
    ChangeProblemsModule,
    ChangeTableModule,
    ProjectMetricsModule,
    SectionBudgetModule,
  ],
  providers: [RenderFormatService, RenderService],
})
export class RenderModule {}
