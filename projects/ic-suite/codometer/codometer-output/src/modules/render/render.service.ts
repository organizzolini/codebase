import { Inject, Injectable } from "@nestjs/common";

import { ChangeProblemsService } from "./modules/change-problems/change-problems.service";
import { ChangeTableService } from "./modules/change-table/change-table.service";
import { ProjectMetricsService } from "./modules/project-metrics/project-metrics.service";
import { SectionBudgetService } from "./modules/section-budget/section-budget.service";
import { RenderFormatService } from "./render-format.service";
import { FOOTER, HEADING, TABLE_HEADER } from "./render.constants";

import type {
  RenderChangesArguments,
  RenderSectionArguments,
} from "./render.types";

/** Renders codometer's measured changes as the body of the report. */
@Injectable()
export class RenderService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(RenderFormatService)
    private readonly formatService: RenderFormatService,
    @Inject(ChangeProblemsService)
    private readonly problems: ChangeProblemsService,
    @Inject(ChangeTableService)
    private readonly table: ChangeTableService,
    @Inject(ProjectMetricsService)
    private readonly projectMetrics: ProjectMetricsService,
    @Inject(SectionBudgetService)
    private readonly budget: SectionBudgetService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The projects every one of whose rows has no value on `main`, in sorted order. */
  private readProjectsLackingBaseline(args: RenderSectionArguments): string[] {
    const rowsByProject = this.formatService.groupBy(
      args.rows,
      (row) => row.project,
    );

    return [...rowsByProject]
      .filter(([, rows]) =>
        rows.every((row) => this.projectMetrics.lacksBaseline(row)),
      )
      .map(([project]) => project)
      .toSorted();
  }

  /** Names the baseline's run, or says there was none. Projects absent from `main` are listed. */
  private renderComparison(args: RenderSectionArguments): string[] {
    if (args.baselineUrl === undefined) {
      return [
        "_No `main` baseline was found, so nothing here is compared with `main`._",
        "",
      ];
    }

    const lacking = this.readProjectsLackingBaseline(args);

    return [
      `_Compared against [\`main\`](${args.baselineUrl})._`,
      "",
      ...(lacking.length === 0
        ? []
        : [
            `_No \`main\` report yet for ${this.listProjects(lacking)}, so they are not compared._`,
            "",
          ]),
    ];
  }

  // 🌎 Public Methods

  /** Names up to ten projects, then how many more there are. */
  public listProjects(projects: readonly string[]): string {
    const shown = projects.slice(0, 10).map((project) => `\`${project}\``);
    const more = projects.length - shown.length;

    return more > 0
      ? `${shown.join(", ")} and ${more} more`
      : `${projects.length} ${projects.length === 1 ? "project" : "projects"}: ${shown.join(", ")}`;
  }

  /** Renders what a branch changed: problems, changes, other files, bundle sizes, and a fold of metrics. */
  renderChanges({
    baselineUrl,
    maximumCharacters,
    pullRequestUrl,
    report,
    types,
  }: RenderChangesArguments): string {
    const { items, metrics, sizes, uncovered } = report;
    const table = { items, pullRequestUrl, types };

    return this.budget.fit({
      maximumCharacters,
      parts: {
        fold: this.projectMetrics.renderFold(metrics),
        problems: this.problems.renderProblems(report),
        sizes: this.projectMetrics.renderSizes({ baselineUrl, sizes }),
        table: this.table.renderTable(table),
        uncovered: this.table.renderUncovered({ pullRequestUrl, uncovered }),
      },
      uncoveredCount: uncovered.length,
      unnamedTable: this.table.renderUnnamedTable(table),
    });
  }

  /**
   * Renders the report body: its heading, and one block per project with
   * something to show.
   */
  renderSection(args: RenderSectionArguments): string {
    const blocks = this.projectMetrics.renderProjects({
      ...args,
      header: TABLE_HEADER,
      skipsNewProjects: true,
    });

    const comparison = this.renderComparison(args);
    const body =
      blocks.length === 0
        ? [
            ...comparison,
            "No codometer changes to report for this pull request.",
          ]
        : [...comparison, ...blocks, FOOTER];

    return [HEADING, "", ...body].join("\n");
  }
}
