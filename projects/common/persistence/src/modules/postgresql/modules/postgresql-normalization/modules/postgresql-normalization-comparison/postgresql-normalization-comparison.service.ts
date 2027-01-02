import { Injectable } from "@nestjs/common";

import {
  POSTGRES_NORMALIZATION_FACT_HEADINGS,
  POSTGRES_NORMALIZATION_PART_TITLE,
  POSTGRES_NORMALIZATION_UNTESTED_HEADING,
} from "../postgresql-normalization-report/modules/postgresql-normalization-render/postgresql-normalization-render.constants";
import { PostgresqlNormalizationRenderService } from "../postgresql-normalization-report/modules/postgresql-normalization-render/postgresql-normalization-render.service";
import { POSTGRES_NORMALIZATION_CERTAINTIES } from "../postgresql-normalization-report/postgresql-normalization-report.constants";
import { POSTGRES_NORMALIZATION_PASSING_REASONS } from "../postgresql-normalization-tables/modules/postgresql-normalization-query/postgresql-normalization-query.constants";

import {
  POSTGRES_NORMALIZATION_COMPARISON_INTRODUCTION,
  POSTGRES_NORMALIZATION_ROW_PATTERN,
  POSTGRES_NORMALIZATION_UNTESTED_COLUMNS_PATTERN,
} from "./postgresql-normalization-comparison.constants";

import type {
  PostgresNormalizationComparisonArguments,
  PostgresNormalizationReportedFact,
} from "./postgresql-normalization-comparison.types";

/**
 * Tells which facts are new and which are gone between two reports in Markdown, however often each repeats.
 */
@Injectable()
export class PostgresqlNormalizationComparisonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly renderer: PostgresqlNormalizationRenderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every fact of a report by its key, but those of the tables left out. */
  private listFacts(
    report: string,
    leftOut: ReadonlySet<string>,
  ): Map<string, PostgresNormalizationReportedFact> {
    const facts = new Map<string, PostgresNormalizationReportedFact>();
    let part = -1;
    let table = "";
    for (const line of report.split("\n")) {
      if (line.startsWith("## ")) {
        part = -1;
        table = line.slice(3);
      } else if (line.endsWith(POSTGRES_NORMALIZATION_PART_TITLE)) {
        part = POSTGRES_NORMALIZATION_CERTAINTIES.findIndex(
          ({ name }) => line === `${name}${POSTGRES_NORMALIZATION_PART_TITLE}`,
        );
      }
      const { fact = "", howMuch = "" } =
        POSTGRES_NORMALIZATION_ROW_PATTERN.exec(line)?.groups ?? {};
      const isRow =
        fact !== POSTGRES_NORMALIZATION_FACT_HEADINGS[0] && !/^-*$/u.test(fact);
      if (part >= 0 && isRow && !leftOut.has(table)) {
        const key = `${table} ${fact}`;
        facts.set(key, { fact, howMuch, key, part, table });
      }
    }

    return facts;
  }

  /** The tables that a report could not test for a reason that another run may not meet. */
  private listPassing(report: string): string[] {
    const [, untested = ""] = report.split(
      `\n${POSTGRES_NORMALIZATION_UNTESTED_HEADING}\n`,
    );

    return untested.split("\n").flatMap((line) => {
      const [reason = "", tables = ""] = line.slice(2).split(": ");

      return POSTGRES_NORMALIZATION_PASSING_REASONS.has(reason)
        ? tables
            .replaceAll(POSTGRES_NORMALIZATION_UNTESTED_COLUMNS_PATTERN, "")
            .split(", ")
        : [];
    });
  }

  /** Facts under a heading, by table and by how sure they are. Nothing without any. */
  private renderPart(
    heading: string,
    facts: readonly PostgresNormalizationReportedFact[],
  ): string[] {
    const tables = new Set(facts.map(({ table }) => table));

    return facts.length === 0
      ? []
      : [
          `### ${heading}`,
          ...[...tables].flatMap((table) =>
            this.renderer.renderSection(
              "####",
              table,
              POSTGRES_NORMALIZATION_CERTAINTIES.map(({ name }, part) => ({
                facts: facts
                  .filter((fact) => fact.table === table && fact.part === part)
                  .map(({ fact, howMuch }) => [fact, howMuch]),
                name,
              })).filter((part) => part.facts.length > 0),
            ),
          ),
        ];
  }

  // 🌎 Public Methods

  /** A Markdown section for a reader who never saw the reports, empty without a change. A surer fact is new. */
  compare({
    after,
    before,
    project,
  }: PostgresNormalizationComparisonArguments): string {
    const passing = new Set([
      ...this.listPassing(before),
      ...this.listPassing(after),
    ]);
    const earlier = this.listFacts(before, passing);
    const now = this.listFacts(after, passing);
    const sections = [
      ...this.renderPart(
        "New",
        [...now.values()].filter(
          ({ key, part }) => part < (earlier.get(key)?.part ?? Infinity),
        ),
      ),
      ...this.renderPart(
        "Gone",
        [...earlier.values()].filter(({ key }) => !now.has(key)),
      ),
    ];
    if (sections.length === 0) {
      return "";
    }

    return [
      `## Repeated facts${project === undefined ? "" : ` in ${project}`}`,
      POSTGRES_NORMALIZATION_COMPARISON_INTRODUCTION,
      ...sections,
      ...(passing.size === 0
        ? []
        : [
            `Left out, since a run could not test them for now: ${[...passing].join(", ")}.`,
          ]),
    ].join("\n\n");
  }
}
