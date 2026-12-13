import { Inject, Injectable } from "@nestjs/common";

import { RenderFormatService } from "../../../../../render/render-format.service";

import type { MeasurementScope } from "../../../../../destinations/destinations.types";
import type { TargetSize } from "../../../../delivery.types";
import type {
  CodeStatisticsResult,
  CodometerStatisticGroup,
  CustomStatisticResultInstance,
} from "@codometer/core";

/**
 * Builds the shields.io badges and badge groups a codometer README block holds.
 */
@Injectable()
export class MarkdownBadgeService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(RenderFormatService)
    private readonly formatService: RenderFormatService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Where one breach sits: a file and its line, or a directory alone. */
  private locateInstance(instance: CustomStatisticResultInstance): string {
    return instance.line === undefined
      ? instance.file
      : `${instance.file}:${String(instance.line)}`;
  }

  // 🌎 Public Methods

  /**
   * Build a single shields.io badge markdown image.
   */
  public buildBadge(
    label: string,
    value: number | string,
    color: string,
  ): string {
    return `![${label}](https://img.shields.io/badge/${this.encodeValue(label)}-${this.encodeValue(value)}-${color}?style=flat-square)`;
  }

  /**
   * Renders the badges of every configured counter in one group, appended after the built-in ones.
   */
  public buildCustomBadges(
    statistics: CodeStatisticsResult,
    group: CodometerStatisticGroup,
  ): string[] {
    // A guarded loop rather than `filter` then `map`, to keep a frame off the deepest stack.
    const badges: string[] = [];

    for (const statistic of statistics.custom) {
      if (statistic.group === group) {
        badges.push(
          this.buildBadge(statistic.label, statistic.count, statistic.color),
        );
      }
    }

    return badges;
  }

  /**
   * Renders the Conventions group, the one that disappears when no configured counter belongs to it.
   */
  public buildCustomGroup(statistics: CodeStatisticsResult): string {
    const badges = this.buildCustomBadges(statistics, "conventions");

    if (badges.length === 0) {
      return "";
    }

    return this.buildGroup("Conventions", badges);
  }

  /**
   * Renders each custom statistic's breaching instances as its own section, one bullet per file and line, or per directory.
   */
  public buildCustomStatisticInstancesSection(
    statistics: CodeStatisticsResult,
  ): string {
    return statistics.custom
      .filter((statistic) => (statistic.instances?.length ?? 0) > 0)
      .map((statistic) => {
        const bullets = (statistic.instances ?? []).map(
          (instance) =>
            `- \`${this.locateInstance(instance)}\` — measured ${instance.measured}`,
        );

        return this.buildGroup(`📝 ${statistic.label}`, bullets);
      })
      .join("\n\n");
  }

  /**
   * Builds one labelled group of badges. The label tells same-named counters in different languages apart.
   */
  public buildGroup(label: string, badges: string[]): string {
    // A real heading rather than a bold line: the block sits under an `##`
    // section, so `###` is the level that continues the document's outline
    // instead of imitating one, which is what markdownlint's MD036 rejects.
    return `### ${label}\n\n${badges.join("\n")}`;
  }

  /**
   * Renders the whole-tree group, named for what the run measured: `Repository` only for the whole repository, else `Project`.
   */
  public buildRepositoryGroup(
    statistics: CodeStatisticsResult,
    scope: MeasurementScope,
  ): string {
    return this.buildGroup(scope === "repository" ? "Repository" : "Project", [
      this.buildBadge("Lines of Code", statistics.linesOfCode, "22c55e"),
      this.buildBadge(
        "Repository Size",
        this.formatService.formatBytes(statistics.repositoryBytes),
        "6b7280",
      ),
      this.buildBadge("Folders", statistics.folders, "4a4a4a"),
      this.buildBadge("Source Files", statistics.sourceFiles, "3178c6"),
      ...this.buildCustomBadges(statistics, "repository"),
    ]);
  }

  /**
   * Renders the Measured Targets group, one badge per measured target. A run that measured no target has no group.
   */
  public buildTargetsGroup(targets: readonly TargetSize[]): string {
    if (targets.length === 0) {
      return "";
    }

    // "Measured Targets" rather than "Targets": codometer's own documentation
    // carries a `Targets` heading explaining the configuration field, and a
    // badge group by the same name would collide with it in the one README that
    // is both.
    return this.buildGroup(
      "Measured Targets",
      targets.map((target) =>
        this.buildBadge(
          `${target.name} Size`,
          this.formatTargetSize(target),
          "6b7280",
        ),
      ),
    );
  }

  /**
   * Encode a value so it can safely appear in a badge URL.
   */
  public encodeValue(input: number | string): string {
    return String(input)
      .replaceAll("-", "--")
      .replaceAll("_", "__")
      .replaceAll(" ", "_");
  }

  /**
   * Formats one target's size, naming its compression unless it was uncompressed. A gzipped figure is never read as bytes on disk.
   */
  public formatTargetSize(target: TargetSize): string {
    const size = this.formatService.formatBytes(target.bytes);

    return target.compression === "none"
      ? size
      : `${size} ${target.compression}`;
  }
}
