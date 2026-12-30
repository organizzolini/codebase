import { Inject, Injectable } from "@nestjs/common";

import { RenderFormatService } from "../../../render-format/render-format.service";
import { METRIC_TABLE_HEADER } from "../../render.constants";

import { ComparisonService } from "./modules/comparison/comparison.service";

import type { RenderSizesArguments } from "./metric-tables.types";
import type { MetricRow } from "./modules/comparison/comparison.types";
import type { ProjectMetrics } from "@codometer/interface";

/** Renders the metric tables, one block for each project. */
@Injectable()
export class MetricTablesService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ComparisonService)
    private readonly comparisonService: ComparisonService,
    @Inject(RenderFormatService)
    private readonly formatService: RenderFormatService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What became of one size, or undefined if nothing did. */
  private readSizeChange(
    row: MetricRow,
    { after, isBaselineUnknown }: ProjectMetrics,
  ): string | undefined {
    const { baseValue, unit, value } = row;
    const isWholeRun = after?.failures.length === 0;
    // A run that measured nothing keeps the baseline; with no failure, the size is gone.
    if (row.removed || (!row.measured && isWholeRun)) {
      return `gone (was ${this.formatService.formatValue(baseValue ?? value, unit)})`;
    }
    if (!this.showsChange(row)) return undefined;
    const size = this.formatService.formatValue(value, unit);
    if (baseValue === undefined)
      return isBaselineUnknown ? size : `${size} (new)`;

    return `${size} (${this.formatService.formatDelta(value - baseValue, unit)})`;
  }

  /**
   * Picks the icon for one row: removed outranks empty, which outranks a breach, which outranks plain growth.
   */
  private readStatus(row: MetricRow): string {
    if (row.removed) return "🗑️";
    if (row.empty) return "⁉️";
    if (row.breach !== undefined) return row.breach === "warn" ? "❗" : "❌";
    if (row.baseValue === undefined) return "🆕";
    return row.value > row.baseValue ? "📈" : "📉";
  }

  /**
   * Renders one project's block, or nothing if it has nothing to show. Only a breach opens it.
   */
  private renderProject(project: string, rows: readonly MetricRow[]): string[] {
    const changed = rows.filter((row) => this.hasChanged(row));
    if (changed.length === 0) return [];

    const open = changed.some((row) => row.breach !== undefined) ? " open" : "";

    return [
      `<details${open}>`,
      `<summary>${this.formatService.formatHtmlCode(project)} — ${changed.length} changed</summary>`,
      "",
      ...METRIC_TABLE_HEADER,
      ...changed.map((row) => this.renderRow(row)),
      "</details>",
      "",
    ];
  }

  /** Renders one block per project with something to show, in name order. */
  private renderProjects(rows: readonly MetricRow[]): string[] {
    return [...this.formatService.groupBy(rows, (row) => row.project)]
      .toSorted(([left], [right]) => (left < right ? -1 : 1))
      .flatMap(([project, grouped]) => this.renderProject(project, grouped));
  }

  /** Renders each changed size of one project, saying so where it is new or gone. */
  private renderProjectSizes(project: ProjectMetrics): string[] {
    const rows = this.comparisonService.compare(project);
    const name = this.formatService.formatCode(project.project);

    return rows.flatMap((row) => {
      const size = this.readSizeChange(row, project);
      if (size === undefined) return [];
      const label =
        rows.length > 1 ? this.formatService.formatCode(row.label) : "";
      const metric = label === "" ? "" : ` ${label}`;

      return [`- ${name}${metric}: ${size}`];
    });
  }

  /** Renders one table row. */
  private renderRow(row: MetricRow): string {
    const delta =
      row.baseValue === undefined ? undefined : row.value - row.baseValue;
    const cells = [
      this.readStatus(row),
      row.removed ? `~~${row.label}~~` : row.label,
      row.removed ? "—" : this.formatService.formatValue(row.value, row.unit),
      row.baseValue === undefined
        ? "—"
        : this.formatService.formatValue(row.baseValue, row.unit),
      this.formatService.formatDelta(delta, row.unit),
    ];

    return `| ${cells.map((cell) => this.formatService.formatCell(cell)).join(" | ")} |`;
  }

  /**
   * Whether a size is new, or changed by enough to show as other than zero. A breach it leaves is under Problems.
   */
  private showsChange(row: MetricRow): boolean {
    const { baseValue, unit, value } = row;
    if (baseValue === undefined) {
      return this.hasChanged({ ...row, breach: undefined });
    }

    return (
      this.formatService.formatValue(Math.abs(value - baseValue), unit) !==
      this.formatService.formatValue(0, unit)
    );
  }

  // 🌎 Public Methods

  /**
   * Whether a metric changed since the baseline, or breaches a limit. A zero-valued metric appearing for the first time is not a change.
   */
  public hasChanged(row: MetricRow): boolean {
    if (row.breach !== undefined) return true;
    if (row.baseValue === undefined) return row.value !== 0 || row.empty;
    return row.value !== row.baseValue;
  }

  /** Every changed metric of each touched project, in one closed fold. */
  public renderFold(metrics: readonly ProjectMetrics[]): string[] {
    const blocks = this.renderProjects(
      metrics.flatMap((project) => this.comparisonService.compare(project)),
    );

    return blocks.length === 0
      ? []
      : [
          "<details>",
          "<summary>📈 All metrics</summary>",
          "",
          ...blocks,
          "</details>",
        ];
  }

  /** The bundle sizes that changed, compared with the latest `main`. */
  public renderSizes({ baselineUrl, sizes }: RenderSizesArguments): string[] {
    // With no baseline at all, nothing is new or changed: there is only now.
    const hasBaseline =
      baselineUrl !== undefined ||
      sizes.some((project) => project.before !== undefined);
    const lines = hasBaseline
      ? sizes.flatMap((project) => this.renderProjectSizes(project))
      : [];
    const main =
      baselineUrl === undefined ? "`main`" : `[\`main\`](${baselineUrl})`;

    return lines.length === 0
      ? []
      : [`**Bundle sizes**, compared with the latest ${main}:`, "", ...lines];
  }
}
