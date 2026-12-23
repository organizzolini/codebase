import { Inject, Injectable } from "@nestjs/common";

import { RenderFormatService } from "../../render-format.service";
import { TABLE_HEADER } from "../../render.constants";

import type {
  MetricRow,
  ProjectFailure,
} from "../../../comparison/comparison.types";
import type { RenderProjectsArguments } from "./project-metrics.types";

/** Renders the metric tables, one block for each project. */
@Injectable()
export class ProjectMetricsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(RenderFormatService)
    private readonly formatService: RenderFormatService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether a project's block opens expanded. Only a breach or a failure opens it; a metric that merely changed stays collapsed.
   */
  private readIsOpen(
    rows: readonly MetricRow[],
    failures: readonly ProjectFailure[],
  ): boolean {
    return failures.length > 0 || rows.some((row) => row.breach !== undefined);
  }

  /** Every project name either a row or a failure mentions, in sorted order. */
  private readProjects(args: RenderProjectsArguments): string[] {
    const projects = new Set([
      ...args.rows.map((row) => row.project),
      ...args.failures.map((failure) => failure.project),
    ]);
    return [...projects].toSorted();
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
   * Names what the run could not do, above the table. A failed input measures nothing, so only this says it failed.
   */
  private renderFailures(failures: readonly ProjectFailure[]): string[] {
    if (failures.length === 0) return [];

    return [
      "> [!CAUTION]",
      `> **could not be measured:**`,
      ">",
      "> | Subject | Why |",
      "> |---------|-----|",
      ...failures.map(
        (failure) => `> | ${failure.subject} | ${failure.reason} |`,
      ),
      "",
    ];
  }

  /** Renders one project's block, or nothing if it has nothing to show. */
  private renderProject(
    project: string,
    rows: readonly MetricRow[],
    failures: readonly ProjectFailure[],
  ): string[] {
    // A project with no report on `main` has nothing to compare, so its rows are listed once above, not tabled.
    const absent = rows.every((row) => this.lacksBaseline(row));
    const changed = rows.filter(
      (row) => this.hasChanged(row) && !(absent && this.lacksBaseline(row)),
    );
    if (changed.length === 0 && failures.length === 0) return [];

    const open = this.readIsOpen(changed, failures) ? " open" : "";
    const summary =
      changed.length === 0
        ? `\`${project}\``
        : `\`${project}\` — ${changed.length} changed`;

    return [
      `<details${open}>`,
      `<summary>${summary}</summary>`,
      "",
      ...this.renderFailures(failures),
      ...(changed.length === 0
        ? []
        : [...TABLE_HEADER, ...changed.map((row) => this.renderRow(row))]),
      "</details>",
      "",
    ];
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

    return `| ${cells.join(" | ")} |`;
  }

  // 🌎 Public Methods

  /** Groups items by whatever project name a case picks out of each one. */
  public groupByProject<Item>(
    items: readonly Item[],
    readProject: (item: Item) => string,
  ): Map<string, Item[]> {
    const groups = new Map<string, Item[]>();

    for (const item of items) {
      const project = readProject(item);
      const existing = groups.get(project);
      if (existing === undefined) groups.set(project, [item]);
      else existing.push(item);
    }

    return groups;
  }

  /**
   * Whether a metric changed since the baseline, or breaches a limit. A zero-valued metric appearing for the first time is not a change.
   */
  public hasChanged(row: MetricRow): boolean {
    if (row.breach !== undefined) return true;
    if (row.baseValue === undefined) return row.value !== 0 || row.empty;
    return row.value !== row.baseValue;
  }

  /**
   * Whether a row has nothing to compare with: no value on `main`, and nothing else that makes it worth showing. A breach, an empty target or a removal still shows.
   */
  public lacksBaseline(row: MetricRow): boolean {
    return (
      row.baseValue === undefined &&
      row.breach === undefined &&
      !row.empty &&
      !row.removed
    );
  }

  /** Renders one block per project with something to show, in name order. */
  public renderProjects(args: RenderProjectsArguments): string[] {
    const rowsByProject = this.groupByProject(args.rows, (row) => row.project);
    const failuresByProject = this.groupByProject(
      args.failures,
      (failure) => failure.project,
    );

    return this.readProjects(args).flatMap((project) =>
      this.renderProject(
        project,
        rowsByProject.get(project) ?? [],
        failuresByProject.get(project) ?? [],
      ),
    );
  }
}
