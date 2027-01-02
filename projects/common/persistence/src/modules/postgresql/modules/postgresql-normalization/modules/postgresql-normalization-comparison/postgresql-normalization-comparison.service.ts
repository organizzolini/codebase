import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_MUTUAL_NOTE } from "../postgresql-normalization-report/modules/postgresql-normalization-render/modules/finding-sentences/finding-sentences.constants";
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
  POSTGRES_NORMALIZATION_FOLLOWING_PATTERN,
  POSTGRES_NORMALIZATION_ROW_PATTERN,
  POSTGRES_NORMALIZATION_SOURCE_PATTERN,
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

  /** How sure the facts are of each claim, the surest being 0. */
  private indexClaims(
    facts: readonly PostgresNormalizationReportedFact[],
  ): Map<string, number> {
    return new Map(
      facts.flatMap(({ claims, part }) => claims.map((claim) => [claim, part])),
    );
  }

  /** What a fact claims: one column of each source, both ways when each gives the other. */
  private listClaims(table: string, fact: string): string[] {
    const { column, sources } =
      POSTGRES_NORMALIZATION_FOLLOWING_PATTERN.exec(fact)?.groups ?? {};
    if (column === undefined || sources === undefined) {
      return [`${table} ${fact}`];
    }

    return sources.split("; ").flatMap((source) => {
      const {
        notes = "",
        route = "",
        start = source,
      } = POSTGRES_NORMALIZATION_SOURCE_PATTERN.exec(source)?.groups ?? {};

      return [
        `${table} ${column} from ${start}${route}`,
        ...(notes.startsWith(POSTGRES_NORMALIZATION_MUTUAL_NOTE)
          ? [`${table} ${start} from ${column}`]
          : []),
      ];
    });
  }

  /** Every fact of a report, but those of the tables left out. */
  private listFacts(
    report: string,
    leftOut: ReadonlySet<string>,
  ): PostgresNormalizationReportedFact[] {
    const facts: PostgresNormalizationReportedFact[] = [];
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
      const { amount = "", fact = "" } =
        POSTGRES_NORMALIZATION_ROW_PATTERN.exec(line)?.groups ?? {};
      const isRow =
        fact !== POSTGRES_NORMALIZATION_FACT_HEADINGS[0] && !/^-*$/u.test(fact);
      if (part >= 0 && isRow && !leftOut.has(table)) {
        const claims = this.listClaims(table, fact);
        facts.push({ amount, claims, fact, part, table });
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
                  .map(({ amount, fact }) => [fact, amount]),
                name,
              })).filter((part) => part.facts.length > 0),
            ),
          ),
        ];
  }

  // 🌎 Public Methods

  /** A Markdown section for a reader who never saw the reports, empty without a change. A surer claim is new. */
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
    const [earlierClaims, claimsNow] = [earlier, now].map((facts) =>
      this.indexClaims(facts),
    );
    const sections = [
      ...this.renderPart(
        "New",
        now.filter(({ claims, part }) =>
          claims.some(
            (claim) => part < (earlierClaims?.get(claim) ?? Infinity),
          ),
        ),
      ),
      ...this.renderPart(
        "Gone",
        earlier.filter(({ claims }) =>
          claims.some((claim) => !claimsNow?.has(claim)),
        ),
      ),
    ];
    if (sections.length === 0 && passing.size === 0) {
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
