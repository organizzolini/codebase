import { Inject, Injectable } from "@nestjs/common";

import { ProjectMetricsService } from "./modules/project-metrics/project-metrics.service";
import { HEADING } from "./render.constants";

import type { RenderSectionArguments } from "./render.types";

/** Renders codometer's measured changes as the body of the report. */
@Injectable()
export class RenderService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ProjectMetricsService)
    private readonly projectMetrics: ProjectMetricsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The projects every one of whose rows has no value on `main`, in sorted order. */
  private readProjectsLackingBaseline(args: RenderSectionArguments): string[] {
    const rowsByProject = this.projectMetrics.groupByProject(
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

  /**
   * Names the run the baseline came from, or says plainly that there was none. Projects with no report on `main` yet are listed, not tabled: their every metric would read as new.
   */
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

  /**
   * Renders the report body: its heading, and one block per project with
   * something to show.
   */
  renderSection(args: RenderSectionArguments): string {
    const blocks = this.projectMetrics.renderProjects(args);

    const comparison = this.renderComparison(args);
    const body =
      blocks.length === 0
        ? [
            ...comparison,
            "No codometer changes to report for this pull request.",
          ]
        : [
            ...comparison,
            ...blocks,
            "*Updated automatically when you push new commits.*",
          ];

    return [HEADING, "", ...body].join("\n");
  }
}
