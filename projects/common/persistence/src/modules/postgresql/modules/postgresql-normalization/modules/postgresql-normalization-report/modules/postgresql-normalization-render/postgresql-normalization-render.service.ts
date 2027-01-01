import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_CERTAINTIES } from "../../postgresql-normalization-report.constants";

import { FindingSentencesService } from "./modules/finding-sentences/finding-sentences.service";
import {
  POSTGRES_NORMALIZATION_INTRODUCTION,
  POSTGRES_NORMALIZATION_NO_TABLES,
  POSTGRES_NORMALIZATION_UNJUDGED_REASONS,
} from "./postgresql-normalization-render.constants";

import type {
  PostgresNormalizationReport,
  PostgresNormalizationReportTable,
  PostgresNormalizationSkip,
} from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationPart } from "./postgresql-normalization-render.types";

/**
 * Renders a report whose counts are already rounded, as text and as Markdown.
 */
@Injectable()
export class PostgresqlNormalizationRenderService {
  // 🏗 Dependency Injection

  constructor(private readonly sentences: FindingSentencesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A heading, its rule, and its cells, all equally wide. */
  private alignColumn(heading: string, cells: readonly string[]): string[] {
    const width = Math.max(...[heading, ...cells].map((cell) => cell.length));

    return [
      heading.padEnd(width),
      "-".repeat(width),
      ...cells.map((cell) => cell.padEnd(width)),
    ];
  }

  /** How many findings of each certainty a table has. */
  private countFindings(table: PostgresNormalizationReportTable): string {
    return (
      this.splitFindings(table)
        .map(
          ({ findings, title }) => `${findings.length} ${title.toLowerCase()}`,
        )
        .join(", ") || "none"
    );
  }

  /** The normal form of a table, or why it has none. */
  private describeForm({
    normalForm,
    unjudged = "not tested",
  }: PostgresNormalizationReportTable): string {
    return normalForm === undefined
      ? `not judged, ${POSTGRES_NORMALIZATION_UNJUDGED_REASONS[unjudged]}`
      : `no violation found up to ${normalForm}`;
  }

  /** The repeated cells, and their share of all cells. One count judged by a sample makes the sum an estimate. */
  private describeRepeats({
    cells,
    findings,
    redundantCells,
    unjudged,
  }: PostgresNormalizationReportTable): string {
    if (cells === undefined || redundantCells === undefined) {
      return "not tested";
    }
    if (redundantCells === 0) {
      // What is near or undecided may repeat, yet is no part of the sum.
      return unjudged === "undecided" ||
        findings.some((finding) => finding.grade === "near")
        ? "none confirmed"
        : "none";
    }
    const percentage = Math.round((redundantCells / cells) * 100);

    const isEstimate = findings.some(
      (finding) =>
        finding.grade === "sampled" && finding.redundantCells !== undefined,
    );

    return `${isEstimate ? "about " : ""}${this.sentences.formatCount(redundantCells)} (${percentage === 0 ? "under 1" : percentage}%)`;
  }

  /** Keeps Markdown from reading a reason's characters as its own. */
  private escape(text: string): string {
    return text.replaceAll(/[\\`*_[\]<>]/gu, String.raw`\$&`);
  }

  /** One line per reason, since one reason may hold for hundreds of tables. */
  private listSkipped(
    skipped: readonly PostgresNormalizationSkip[],
    writeReason: (reason: string) => string,
  ): string[] {
    const reasons = new Map<string, string[]>();
    for (const { columns, reason, table } of skipped) {
      const name = this.sentences.quote(table);
      const names = reasons.get(reason) ?? [];
      names.push(
        columns === undefined
          ? name
          : `${name} (${columns.map((column) => this.sentences.quote(column)).join(", ")})`,
      );
      reasons.set(reason, names);
    }

    return [...reasons].map(
      ([reason, names]) => `- ${writeReason(reason)}: ${names.join(", ")}`,
    );
  }

  /** The findings of one table, the surest first. */
  private renderSection(
    table: PostgresNormalizationReportTable,
    heading: string,
  ): string[] {
    const section = [`${heading} ${this.sentences.quote(table.name)}`];
    for (const { findings, title } of this.splitFindings(table)) {
      const sentences = this.sentences.list(findings);
      section.push(
        `${title}:`,
        sentences.map((sentence) => `- ${sentence}`).join("\n"),
      );
    }

    return section;
  }

  /** Renders one row per table, its columns aligned as oxfmt does. */
  private renderSummary(
    tables: readonly PostgresNormalizationReportTable[],
  ): string {
    const columns = [
      // A pipe would end the cell, even in a code span.
      this.alignColumn(
        "Table",
        tables.map(({ name }) =>
          this.sentences.quote(name).replaceAll("|", String.raw`\|`),
        ),
      ),
      this.alignColumn(
        "Normal form",
        tables.map((table) => this.describeForm(table)),
      ),
      this.alignColumn(
        "Repeated cells",
        tables.map((table) => this.describeRepeats(table)),
      ),
      this.alignColumn(
        "Findings",
        tables.map((table) => this.countFindings(table)),
      ),
    ];

    return ["", "", ...tables]
      .map(
        (_, index) =>
          `| ${columns.flatMap((cells) => cells.slice(index, index + 1)).join(" | ")} |`,
      )
      .join("\n");
  }

  /** Splits findings by how sure they are, leaving empty parts out. */
  private splitFindings({
    findings,
  }: PostgresNormalizationReportTable): PostgresNormalizationPart[] {
    return POSTGRES_NORMALIZATION_CERTAINTIES.map(({ grades, title }) => ({
      findings: findings.filter(({ grade }) => grades.has(grade)),
      title,
    })).filter((part) => part.findings.length > 0);
  }

  // 🌎 Public Methods

  /** Renders one section per table with findings, each under a heading of the level given, such as `##`. */
  renderFindings(
    tables: readonly PostgresNormalizationReportTable[],
    heading: string,
  ): string {
    const sections: string[] = [];
    for (const table of tables) {
      if (table.findings.length > 0) {
        sections.push(...this.renderSection(table, heading));
      }
    }

    return sections.join("\n\n");
  }

  /** Renders a page with a summary and one section per table with findings. */
  renderMarkdown({ skipped, tables }: PostgresNormalizationReport): string {
    const untested = this.listSkipped(skipped, (reason) => this.escape(reason));
    const sections = this.renderFindings(tables, "##");

    return `${[
      "# Normalization",
      ...POSTGRES_NORMALIZATION_INTRODUCTION,
      "## Summary",
      tables.length === 0
        ? POSTGRES_NORMALIZATION_NO_TABLES
        : this.renderSummary(tables),
      ...(sections === "" ? [] : [sections]),
      ...(untested.length === 0 ? [] : ["## Not tested", untested.join("\n")]),
    ].join("\n\n")}\n`;
  }

  /** Renders the same for a terminal, every table in one place. */
  renderText({ skipped, tables }: PostgresNormalizationReport): string {
    const untested = this.listSkipped(skipped, (reason) => reason);

    const lines = tables.length === 0 ? [POSTGRES_NORMALIZATION_NO_TABLES] : [];
    for (const table of tables) {
      lines.push(
        `${this.sentences.quote(table.name)}: ${this.describeForm(table)}. Repeated cells: ${this.describeRepeats(table)}.`,
      );
      for (const { findings, title } of this.splitFindings(table)) {
        const sentences = this.sentences.list(findings);
        lines.push(`  ${title}`, `  - ${sentences.join("\n  - ")}`);
      }
    }

    return `${[
      ...lines,
      ...(untested.length === 0 ? [] : ["", "Not tested", ...untested]),
    ].join("\n")}\n`;
  }
}
