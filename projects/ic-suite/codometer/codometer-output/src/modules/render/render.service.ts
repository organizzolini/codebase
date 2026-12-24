import { Inject, Injectable } from "@nestjs/common";

import { ChangeProblemsService } from "./modules/change-problems/change-problems.service";
import { ChangeTableService } from "./modules/change-table/change-table.service";
import { MetricTablesService } from "./modules/metric-tables/metric-tables.service";
import { SectionFitService } from "./modules/section-fit/section-fit.service";

import type { RenderChangesArguments } from "./render.types";

/** Renders what a branch changed as the body of codometer's report. */
@Injectable()
export class RenderService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ChangeProblemsService)
    private readonly problems: ChangeProblemsService,
    @Inject(ChangeTableService)
    private readonly table: ChangeTableService,
    @Inject(MetricTablesService)
    private readonly metricTables: MetricTablesService,
    @Inject(SectionFitService)
    private readonly sectionFit: SectionFitService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Renders what a branch changed: problems, changes, other files, unchanged types, bundle sizes, and metrics. */
  renderChanges({
    baselineUrl,
    maximumCharacters,
    pullRequestUrl,
    report,
    types,
  }: RenderChangesArguments): string {
    const { items, metrics, sizes, unlisted, unreadTypes } = report;
    const table = { items, pullRequestUrl, types };

    return this.sectionFit.fit({
      maximumCharacters,
      parts: {
        fold: this.metricTables.renderFold(metrics),
        problems: this.problems.renderProblems(report),
        sizes: this.metricTables.renderSizes({ baselineUrl, sizes }),
        table: this.table.renderTable(table),
        unchanged: this.table.renderUnchanged({ items, types, unreadTypes }),
        unlisted: this.table.renderUnlisted({ pullRequestUrl, unlisted }),
      },
      unlistedCount: unlisted.length,
      unnamedTable: this.table.renderUnnamedTable(table),
    });
  }
}
