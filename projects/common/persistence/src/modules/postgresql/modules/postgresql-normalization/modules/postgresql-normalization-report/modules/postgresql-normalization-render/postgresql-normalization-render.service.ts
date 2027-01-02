import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_CERTAINTIES } from "../../postgresql-normalization-report.constants";
import { PostgresqlNormalizationFactsService } from "../postgresql-normalization-facts/postgresql-normalization-facts.service";

import { FindingSentencesService } from "./modules/finding-sentences/finding-sentences.service";
import {
  POSTGRES_NORMALIZATION_FACT_HEADINGS,
  POSTGRES_NORMALIZATION_INTRODUCTION,
  POSTGRES_NORMALIZATION_NO_TABLES,
  POSTGRES_NORMALIZATION_PART_TITLE,
  POSTGRES_NORMALIZATION_UNJUDGED_REASONS,
  POSTGRES_NORMALIZATION_UNTESTED_HEADING,
} from "./postgresql-normalization-render.constants";

import type {
  PostgresNormalizationReport,
  PostgresNormalizationReportTable,
  PostgresNormalizationSkip,
} from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationPart,
  PostgresNormalizationSection,
} from "./postgresql-normalization-render.types";

/**
 * Renders a report whose counts are already rounded, as Markdown.
 */
@Injectable()
export class PostgresqlNormalizationRenderService {
  // 🏗 Dependency Injection

  constructor(
    private readonly facts: PostgresqlNormalizationFactsService,
    private readonly sentences: FindingSentencesService,
  ) {}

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

  /** How many facts of each certainty a table has. */
  private countFacts({ parts }: PostgresNormalizationSection): string {
    return (
      parts
        .map(({ facts, name }) => `${facts.length} ${name.toLowerCase()}`)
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
      // What is near, doubtful or undecided may repeat, yet is no part of the sum.
      return unjudged === "undecided" ||
        findings.some(
          ({ freeText, grade }) => freeText !== undefined || grade === "near",
        )
        ? "none confirmed"
        : "none";
    }
    const percentage = Math.round((redundantCells / cells) * 100);

    const isEstimate = findings.some(
      (finding) =>
        finding.grade === "sampled" &&
        finding.redundantCells !== undefined &&
        finding.freeText === undefined,
    );

    return `${isEstimate ? "about " : ""}${this.sentences.formatCount(redundantCells)} (${percentage === 0 ? "under 1" : percentage}%)`;
  }

  /** Keeps Markdown from reading a reason's characters as its own. */
  private escape(text: string): string {
    return text.replaceAll(/[\\`*_[\]<>]/gu, String.raw`\$&`);
  }

  /** The tables with their findings in words, the one that repeats most first, and those untested last. */
  private listSections(
    tables: readonly PostgresNormalizationReportTable[],
  ): PostgresNormalizationSection[] {
    const sections: PostgresNormalizationSection[] = [];
    for (const table of tables) {
      const parts: PostgresNormalizationPart[] = [];
      for (const [
        certainty,
        { name },
      ] of POSTGRES_NORMALIZATION_CERTAINTIES.entries()) {
        const facts = this.sentences.list(
          table.findings.filter(
            (finding) => this.facts.findCertainty(finding) === certainty,
          ),
        );
        if (facts.length > 0) {
          parts.push({ facts, name });
        }
      }
      sections.push({ parts, table });
    }

    return sections.toSorted(
      (
        { table: { redundantCells: left = -1 } },
        { table: { redundantCells: right = -1 } },
      ) => right - left,
    );
  }

  /** One line per reason, since one reason may hold for hundreds of tables. */
  private listSkipped(skipped: readonly PostgresNormalizationSkip[]): string[] {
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
      ([reason, names]) => `- ${this.escape(reason)}: ${names.join(", ")}`,
    );
  }

  /** Renders one row per table. */
  private renderSummary(
    sections: readonly PostgresNormalizationSection[],
  ): string {
    return this.renderTable(
      ["Table", "Normal form", "Repeated cells", "Denormalized facts"],
      sections.map((section) => [
        this.sentences.quote(section.table.name),
        this.describeForm(section.table),
        this.describeRepeats(section.table),
        this.countFacts(section),
      ]),
    );
  }

  // 🌎 Public Methods

  /** Renders a page with a summary and one section per table with findings. */
  renderMarkdown({ skipped, tables }: PostgresNormalizationReport): string {
    const sections = this.listSections(tables);
    const untested = this.listSkipped(skipped);

    return `${[
      "# Normalization",
      ...POSTGRES_NORMALIZATION_INTRODUCTION,
      "## Summary",
      tables.length === 0
        ? POSTGRES_NORMALIZATION_NO_TABLES
        : this.renderSummary(sections),
      ...sections.flatMap(({ parts, table }) =>
        this.renderSection("##", this.sentences.quote(table.name), parts),
      ),
      ...(untested.length === 0
        ? []
        : [POSTGRES_NORMALIZATION_UNTESTED_HEADING, untested.join("\n")]),
    ].join("\n\n")}\n`;
  }

  /** The parts of one table under its name, each in a table of its own. Nothing without parts. */
  renderSection(
    heading: string,
    table: string,
    parts: readonly PostgresNormalizationPart[],
  ): string[] {
    return parts.length === 0
      ? []
      : [
          `${heading} ${table}`,
          ...parts.flatMap(({ facts, name }) => [
            `${name}${POSTGRES_NORMALIZATION_PART_TITLE}`,
            this.renderTable(POSTGRES_NORMALIZATION_FACT_HEADINGS, facts),
          ]),
        ];
  }

  /** Renders a table, its columns aligned as oxfmt does. */
  renderTable(
    headings: readonly string[],
    rows: readonly (readonly string[])[],
  ): string {
    const columns = headings.map((heading, index) =>
      this.alignColumn(
        heading,
        rows.map((row) => row[index] ?? ""),
      ),
    );

    return ["", "", ...rows]
      .map(
        (_, line) =>
          `| ${columns.map((cells) => cells[line] ?? "").join(" | ")} |`,
      )
      .join("\n");
  }
}
