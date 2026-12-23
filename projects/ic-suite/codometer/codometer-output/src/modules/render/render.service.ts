import { Inject, Injectable } from "@nestjs/common";

import { RenderFormatService } from "../render-format/render-format.service";

import { ChangeProblemsService } from "./modules/change-problems/change-problems.service";
import { ChangeTableService } from "./modules/change-table/change-table.service";
import { MetricTablesService } from "./modules/metric-tables/metric-tables.service";
import { SectionFitService } from "./modules/section-fit/section-fit.service";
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
    @Inject(MetricTablesService)
    private readonly metricTables: MetricTablesService,
    @Inject(SectionFitService)
    private readonly sectionFit: SectionFitService,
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
        rows.every((row) => this.metricTables.lacksBaseline(row)),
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
    const { items, metrics, sizes, unlisted } = report;
    const table = { items, pullRequestUrl, types };

    return this.sectionFit.fit({
      maximumCharacters,
      parts: {
        fold: this.metricTables.renderFold(metrics),
        problems: this.problems.renderProblems(report),
        sizes: this.metricTables.renderSizes({ baselineUrl, sizes }),
        table: this.table.renderTable(table),
        unlisted: this.table.renderUnlisted({ pullRequestUrl, unlisted }),
      },
      unlistedCount: unlisted.length,
      unnamedTable: this.table.renderUnnamedTable(table),
    });
  }

  /**
   * Renders the report body: its heading, and one block per project with
   * something to show.
   */
  renderSection(args: RenderSectionArguments): string {
    const blocks = this.metricTables.renderProjects({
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
