import { Inject, Injectable } from "@nestjs/common";

import { RenderFormatService } from "../render-format/render-format.service";

import {
  ABSENT_LABEL,
  CONFIGURATION_HEADING,
  LIMIT_TABLE_COLUMNS,
  SIZE_METRIC_SUFFIX,
} from "./render-configuration.constants";

import type {
  ConfiguredDirectory,
  ConfiguredLimitRow,
  RenderConfigurationArguments,
} from "./render-configuration.types";

/**
 * Turns a resolved configuration listing into the document a reader gets: markdown by default, JSON when a tool parses it.
 *
 * Kept apart from the command and the service, so the document's shape is testable on its own.
 */
@Injectable()
export class RenderConfigurationService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(RenderFormatService)
    private readonly formatService: RenderFormatService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Renders a limit with its metric's unit. Only size analysis produces a `.size` metric, so the suffix is a sound test.
   */
  private formatLimitValue(metric: string, value: number): string {
    return metric.endsWith(SIZE_METRIC_SUFFIX)
      ? this.formatService.formatBytes(value)
      : this.formatService.formatCount(value);
  }

  /** Renders everything one configuration file resolved to. */
  private renderDirectory(entry: ConfiguredDirectory): string {
    const { configuration } = entry;

    if (configuration === undefined) {
      return [
        `## ${entry.directory}`,
        "",
        `Declared in \`${entry.path}\`.`,
        "",
        `- ⚠️ Could not be read: ${entry.error ?? "unknown error"}`,
      ].join("\n");
    }

    return [
      `## ${entry.directory}`,
      "",
      `Declared in \`${entry.path}\`.`,
      "",
      `- Inputs: ${this.renderNames(configuration.inputs.map((input) => input.name))}`,
      `- Limits: ${String(configuration.limits.length)}`,
      `- Custom statistics: ${this.renderNames(configuration.custom.map((statistic) => statistic.label))}`,
      `- Python command: \`${configuration.python.command}\``,
      `- Excluded globs: ${String(configuration.exclude.length)}`,
      `- Exclude files: ${this.renderNames(configuration.excludeFrom)}`,
    ].join("\n");
  }

  /** Renders the limits as a markdown table, or a line saying there are none. */
  private renderLimitsTable(rows: readonly ConfiguredLimitRow[]): string {
    if (rows.length === 0) {
      return "No limits are configured.";
    }

    return [
      this.renderRow(LIMIT_TABLE_COLUMNS),
      this.renderRow(LIMIT_TABLE_COLUMNS.map(() => "---")),
      ...rows.map((row) =>
        this.renderRow([
          row.directory,
          `\`${row.metric}\``,
          row.label,
          row.severity,
          row.value,
          `\`${row.path}\``,
        ]),
      ),
    ].join("\n");
  }

  /** Renders a list of names, or an em dash when the list is empty. */
  private renderNames(names: readonly string[]): string {
    return names.length === 0 ? "—" : names.join(", ");
  }

  /**
   * Renders why the walk root did not answer. The limits below stand, but the walk used the built-in exclusions.
   */
  private renderRootError(rootError: string | undefined): string[] {
    if (rootError === undefined) {
      return [];
    }

    return [
      `- ⚠️ Nothing answered for the walk root, so the built-in exclusions were used instead: ${rootError}`,
      "",
    ];
  }

  /** Renders one markdown table row, escaping nothing a path may not hold. */
  private renderRow(cells: readonly string[]): string {
    return `| ${cells.join(" | ")} |`;
  }

  // 🌎 Public Methods

  /** Renders the listing in the requested format. */
  public render(args: RenderConfigurationArguments): string {
    if (args.format === "json") {
      return JSON.stringify(
        args.limitsOnly
          ? { limits: args.limitRows, rootError: args.rootError ?? null }
          : {
              configurations: args.described,
              rootError: args.rootError ?? null,
            },
        undefined,
        2,
      );
    }

    if (args.limitsOnly) {
      return [
        `${CONFIGURATION_HEADING}: Limits`,
        "",
        ...this.renderRootError(args.rootError),
        this.renderLimitsTable(args.limitRows),
      ].join("\n");
    }

    return [
      CONFIGURATION_HEADING,
      "",
      ...this.renderRootError(args.rootError),
      ...args.described.map((entry) => this.renderDirectory(entry)),
      "",
      `${CONFIGURATION_HEADING}: Limits`.replace("# 🔧", "## 🔧"),
      "",
      this.renderLimitsTable(args.limitRows),
    ].join("\n");
  }

  /** Flattens every configured limit into one row per limit, in walk order. */
  public toLimitRows(
    described: readonly ConfiguredDirectory[],
  ): ConfiguredLimitRow[] {
    return described.flatMap((entry) =>
      (entry.configuration?.limits ?? []).map((limit) => ({
        directory: entry.directory,
        label: limit.label ?? ABSENT_LABEL,
        metric: limit.metric,
        path: entry.path,
        severity: limit.severity,
        value: this.formatLimitValue(limit.metric, limit.value),
      })),
    );
  }
}
