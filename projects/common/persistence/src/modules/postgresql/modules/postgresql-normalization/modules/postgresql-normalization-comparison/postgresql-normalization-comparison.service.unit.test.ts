import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { PostgresqlNormalizationFactsService } from "../postgresql-normalization-report/modules/postgresql-normalization-facts/postgresql-normalization-facts.service";
import { PostgresqlNormalizationFormService } from "../postgresql-normalization-report/modules/postgresql-normalization-form/postgresql-normalization-form.service";
import { FindingSentencesService } from "../postgresql-normalization-report/modules/postgresql-normalization-render/modules/finding-sentences/finding-sentences.service";
import { PostgresqlNormalizationRenderService } from "../postgresql-normalization-report/modules/postgresql-normalization-render/postgresql-normalization-render.service";
import { PostgresqlNormalizationReportService } from "../postgresql-normalization-report/postgresql-normalization-report.service";
import { POSTGRES_NORMALIZATION_PASSING_REASONS } from "../postgresql-normalization-tables/modules/postgresql-normalization-query/postgresql-normalization-query.constants";

import { PostgresqlNormalizationComparisonService } from "./postgresql-normalization-comparison.service";

import type {
  PostgresNormalizationFinding,
  PostgresNormalizationSkip,
} from "../../postgresql-normalization.types";

const PROVIDERS = [
  FindingSentencesService,
  PostgresqlNormalizationFactsService,
  PostgresqlNormalizationFormService,
  PostgresqlNormalizationReferencesService,
  PostgresqlNormalizationRenderService,
  PostgresqlNormalizationReportService,
];

const TABLE = "shop.addresses";

const find = (
  determinant: string,
  overrides: Partial<PostgresNormalizationFinding> = {},
  table = TABLE,
): PostgresNormalizationFinding => ({
  candidate: {
    dependents: ["city"],
    determinant: [determinant],
    kind: "dependency",
    table,
  },
  grade: "observed",
  redundantCells: 270,
  ...overrides,
});

describe(PostgresqlNormalizationComparisonService, () => {
  let reports: PostgresqlNormalizationReportService;
  let service: PostgresqlNormalizationComparisonService;

  /** A report in Markdown with these findings. */
  const write = (
    findings: PostgresNormalizationFinding[],
    skipped: PostgresNormalizationSkip[] = [],
  ): string =>
    reports.renderMarkdown({
      skipped,
      tables: [
        ...new Set(findings.map(({ candidate }) => candidate.table)),
      ].map((name) => ({
        cells: 1000,
        findings: findings.filter(({ candidate }) => candidate.table === name),
        name,
        normalForm: "Second Normal Form",
        redundantCells: 270,
      })),
    });

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      PostgresqlNormalizationComparisonService,
      { providers: PROVIDERS },
    );
    service = instance;
    reports = module.get(PostgresqlNormalizationReportService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationComparisonService,
      { providers: PROVIDERS },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationComparisonService);
  });

  it("says what is new and gone, by table and by how sure it is", () => {
    const section = service.compare({
      after: write([
        find("zip", { grade: "near", score: 0.97 }),
        find("street"),
        find("a|b", {}, "shop.orders"),
      ]),
      before: write([find("region")]),
      project: "shop",
    });

    expect(section.split("\n").filter((line) => line !== "")).toStrictEqual([
      "## Repeated facts in shop",
      expect.stringContaining("A table repeats a fact when"),
      "### New",
      "#### `shop.addresses`",
      "Fully denormalized:",
      "| Repeated fact                | How much  |",
      "| ---------------------------- | --------- |",
      "| `city` follows from `street` | 270 times |",
      "Partially denormalized:",
      "| Repeated fact                    | How much                        |",
      "| -------------------------------- | ------------------------------- |",
      "| `city` mostly follows from `zip` | 270 times, with a score of 0.97 |",
      "#### `shop.orders`",
      "Fully denormalized:",
      "| Repeated fact              | How much  |",
      "| -------------------------- | --------- |",
      "| `city` follows from `a\\|b` | 270 times |",
      "### Gone",
      "#### `shop.addresses`",
      "Fully denormalized:",
      "| Repeated fact                | How much  |",
      "| ---------------------------- | --------- |",
      "| `city` follows from `region` | 270 times |",
    ]);
  });

  it("is empty when only how often a fact repeats differs", () => {
    expect(
      service.compare({
        after: write([find("zip", { redundantCells: 9 })]),
        before: write([find("zip")]),
      }),
    ).toBe("");
  });

  it("takes a fact that is surer than before for new, and a less sure one for known", () => {
    const near = write([find("zip", { grade: "near", score: 0.97 })]);
    const observed = write([find("zip")]);

    const section = service.compare({ after: observed, before: near });

    expect(section).toMatch(/### New\n[^]*`city` follows from `zip`/u);
    expect(section).not.toContain("### Gone");
    expect(service.compare({ after: near, before: observed })).toBe("");
    expect(service.compare({ after: near, before: near })).toBe("");
  });

  it("compares each source of a column, and names the whole row", () => {
    const one = write([find("zip")]);
    const both = write([find("zip"), find("street", { redundantCells: 9 })]);
    const row = "`city` follows from each of: `street`; `zip`";

    expect(service.compare({ after: both, before: one })).toMatch(
      new RegExp(`### New\n[^]*${row}`, "u"),
    );
    expect(service.compare({ after: one, before: both })).toMatch(
      new RegExp(`### Gone\n[^]*${row}`, "u"),
    );
    expect(service.compare({ after: one, before: both })).not.toContain(
      "### New",
    );
  });

  it("knows a fact again whose two columns no longer give each other", () => {
    const back: PostgresNormalizationFinding = {
      ...find("city"),
      candidate: {
        dependents: ["zip"],
        determinant: ["city"],
        kind: "dependency",
        table: TABLE,
      },
    };
    const mutual = write([find("zip"), back]);

    expect(
      service.compare({ after: mutual, before: write([find("zip")]) }),
    ).toContain("### New");
    expect(
      service.compare({ after: write([find("zip")]), before: mutual }),
    ).not.toContain("### New");
  });

  it("names a table left out, even when nothing else differs", () => {
    const [reason = ""] = POSTGRES_NORMALIZATION_PASSING_REASONS;

    expect(
      service.compare({
        after: write([], [{ reason, table: TABLE }]),
        before: write([find("zip")]),
      }),
    ).toMatch(/for now: `shop\.addresses`\.$/u);
  });

  it("takes every fact for new without an earlier report, and names no project", () => {
    const section = service.compare({
      after: write([find("zip")]),
      before: "",
    });

    expect(section).toMatch(/^## Repeated facts\n/u);
    expect(section).not.toContain("### Gone");
  });

  it.each([...POSTGRES_NORMALIZATION_PASSING_REASONS])(
    "leaves out a table that one run could not test for now: %s",
    (reason) => {
      const skipped = [
        { columns: ["a", "b"], reason, table: TABLE },
        { reason, table: "shop.others" },
      ];
      const orders = find("zip", {}, "shop.orders");

      const section = service.compare({
        after: write([orders], skipped),
        before: write([find("zip"), find("zip", {}, "shop.others")]),
      });

      expect(section).not.toContain("### Gone");
      expect(section).toContain("#### `shop.orders`");
      expect(section).toContain(
        "Left out, since a run could not test them for now: `shop.addresses`, `shop.others`.",
      );
    },
  );

  it("compares a table that a run left out for good", () => {
    expect(
      service.compare({
        after: write([], [{ reason: "it holds no rows", table: TABLE }]),
        before: write([find("zip")]),
      }),
    ).toContain("### Gone");
  });
});
