import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { PostgresqlNormalizationFactsService } from "../postgresql-normalization-facts/postgresql-normalization-facts.service";

import { FindingSentencesService } from "./modules/finding-sentences/finding-sentences.service";
import { PostgresqlNormalizationRenderService } from "./postgresql-normalization-render.service";

import type {
  PostgresNormalizationReport,
  PostgresNormalizationReportTable,
} from "../../../../postgresql-normalization.types";

const table = (
  overrides: Partial<PostgresNormalizationReportTable> = {},
): PostgresNormalizationReportTable => ({
  cells: 1000,
  columns: ["id", "label"],
  findings: [],
  name: "sample.notes",
  normalForm: "4NF",
  redundantCells: 0,
  ...overrides,
});

const untested = (
  unjudged: NonNullable<PostgresNormalizationReportTable["unjudged"]>,
): PostgresNormalizationReportTable => ({
  columns: ["id", "label"],
  findings: [],
  name: "sample.notes",
  unjudged,
});

const group = (
  column: string,
  grade: "declared" | "near" | "suspected",
): PostgresNormalizationReportTable["findings"][number] => ({
  candidate: {
    columns: [column],
    kind: "repeated-group",
    table: "sample.notes",
  },
  grade,
});

describe(PostgresqlNormalizationRenderService, () => {
  let service: PostgresqlNormalizationRenderService;

  const renderRow = (one: PostgresNormalizationReportTable): string =>
    service
      .renderMarkdown({ skipped: [], tables: [one] })
      .split("\n")
      .filter((line) => line.startsWith("| `"))
      .join("\n")
      .replaceAll(/ +/gu, " ");

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationRenderService,
      {
        providers: [
          FindingSentencesService,
          PostgresqlNormalizationFactsService,
          PostgresqlNormalizationReferencesService,
        ],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationRenderService,
      {
        providers: [
          FindingSentencesService,
          PostgresqlNormalizationFactsService,
          PostgresqlNormalizationReferencesService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationRenderService);
  });

  it.each([
    [table(), "no violation found up to 4NF", "none"],
    [
      table({ normalForm: "2NF", redundantCells: 190 }),
      "no violation found up to 2NF",
      "190 (19%)",
    ],
    [
      table({ cells: 1_200_000, redundantCells: 1200 }),
      "no violation found up to 4NF",
      "1,200 (under 1%)",
    ],
    [
      untested("schema only"),
      "not judged, only the schema was read",
      "not tested",
    ],
    [
      untested("no unique key"),
      "not judged, it has no unique key",
      "not tested",
    ],
    [untested("no rows"), "not judged, it holds no rows", "not tested"],
    [
      untested("not tested"),
      "not judged, its rows were not tested",
      "not tested",
    ],
  ])("sums a table up: %#", (one, form, repeats) => {
    expect(renderRow(one)).toBe(
      `| \`sample.notes\` | ${form} | ${repeats} | none |`,
    );
    expect(service.renderText({ skipped: [], tables: [one] })).toContain(
      `\`sample.notes\`: ${form}. Repeated cells: ${repeats}.`,
    );
  });

  it("says that the repeats of a near finding are not confirmed", () => {
    expect(renderRow(table({ findings: [group("price", "near")] }))).toContain(
      "| none confirmed |",
    );
  });

  it.each([
    [1_200_000, "about 1,200,000 (24%)"],
    [1200, "about 1,200 (under 1%)"],
  ])("marks a count judged by a sample: %d", (redundantCells, repeats) => {
    const column = "price";
    const foreignKey = {
      columns: ["product_id"],
      referencedColumns: ["id"],
      referencedTable: "sample.products",
    };

    expect(
      renderRow(
        table({
          cells: 4_900_000,
          findings: [
            group("total", "declared"),
            {
              candidate: {
                column,
                foreignKey,
                kind: "copied-parent-column",
                table: "sample.notes",
              },
              grade: "sampled",
              redundantCells,
            },
          ],
          redundantCells,
        }),
      ),
    ).toContain(`| ${repeats} |`);
  });

  it("aligns the summary as oxfmt does", () => {
    expect(
      service.renderMarkdown({
        skipped: [],
        tables: [table(), { ...untested("no rows"), name: "sample.a" }],
      }),
    ).toContain(
      [
        "| Table          | Normal form                  | Repeated cells | Findings |",
        "| -------------- | ---------------------------- | -------------- | -------- |",
        "| `sample.notes` | no violation found up to 4NF | none           | none     |",
        "| `sample.a`     | not judged, it holds no rows | not tested     | none     |",
      ].join("\n"),
    );
  });

  it("counts the findings of each certainty", () => {
    expect(
      renderRow(
        table({
          findings: [
            group("a", "declared"),
            group("b", "suspected"),
            group("c", "suspected"),
          ],
        }),
      ),
    ).toContain("| 1 confirmed, 2 suspected |");
  });

  it("escapes pipes inside the summary table alone", () => {
    const markdown = service.renderMarkdown({
      skipped: [],
      tables: [table({ findings: [group("a|b", "near")], name: "sample.x|y" })],
    });

    expect(markdown).toContain(String.raw`| ${"`"}sample.x\|y${"`"} `);
    expect(markdown).toContain("## `sample.x|y`");
    expect(markdown).toContain("- `a|b` may");
  });

  const report: PostgresNormalizationReport = {
    skipped: [
      { reason: "a view", table: "sample.old" },
      { columns: ["a", "b"], reason: "too *wide*_", table: "sample.notes" },
      { reason: "a view", table: "sample.older" },
    ],
    tables: [
      table({ name: "sample.clean" }),
      table({ findings: [group("a", "declared"), group("b", "suspected")] }),
    ],
  };

  it("gives only tables with findings a section, and groups what was not tested", () => {
    const markdown = service.renderMarkdown(report);

    expect(
      markdown.split("\n").filter((line) => /^[#-]|:$/u.test(line)),
    ).toStrictEqual([
      "# Normalization",
      "## Summary",
      "## `sample.notes`",
      "Confirmed:",
      "- `a` may hold several values in one cell.",
      "Suspected:",
      "- `b` may hold several values in one cell.",
      "## Not tested",
      "- a view: `sample.old`, `sample.older`",
      String.raw`- too \*wide\*\_: ${"`"}sample.notes${"`"} (${"`"}a${"`"}, ${"`"}b${"`"})`,
    ]);
    expect(markdown.endsWith("\n")).toBe(true);
    expect(markdown.endsWith("\n\n")).toBe(false);
  });

  it("renders the same as text", () => {
    expect(service.renderText(report)).toBe(
      [
        "`sample.clean`: no violation found up to 4NF. Repeated cells: none.",
        "`sample.notes`: no violation found up to 4NF. Repeated cells: none.",
        "  Confirmed",
        "  - `a` may hold several values in one cell.",
        "  Suspected",
        "  - `b` may hold several values in one cell.",
        "",
        "Not tested",
        "- a view: `sample.old`, `sample.older`",
        "- too *wide*_: `sample.notes` (`a`, `b`)",
        "",
      ].join("\n"),
    );
  });

  it("sets doubted findings apart, below the rest, and confirms no repeats by them", () => {
    const doubts = { blank: true, prose: [] };
    const one = table({
      findings: [
        { ...group("a", "near"), doubts },
        { ...group("b", "declared"), doubts },
        group("c", "suspected"),
      ],
    });

    expect(renderRow(one)).toContain(
      "| none confirmed | 1 suspected, 2 low confidence |",
    );
    expect(service.renderText({ skipped: [], tables: [one] })).toMatch(
      /Suspected\n {2}- `c`[^\n]*\n {2}Low confidence\n {2}- `a`[^\n]*\n {2}- `b`/u,
    );
  });

  it("puts the table that repeats most first, and one that was not tested last", () => {
    const tables = [
      untested("no rows"),
      table({
        findings: [group("a", "near")],
        name: "sample.few",
        redundantCells: 2,
      }),
      table({ name: "sample.none" }),
      table({
        findings: [group("a", "near")],
        name: "sample.many",
        redundantCells: 20,
      }),
    ];
    const names = ["sample.many", "sample.few", "sample.none", "sample.notes"];

    expect(
      service
        .renderMarkdown({ skipped: [], tables })
        .match(/^(?:\| |## )`[^`]*`/gmu),
    ).toStrictEqual([
      ...names.map((name) => `| \`${name}\``),
      ...names.slice(0, 2).map((name) => `## \`${name}\``),
    ]);
    expect(
      service.renderText({ skipped: [], tables }).match(/^`[^`]*`/gmu),
    ).toStrictEqual(names.map((name) => `\`${name}\``));
  });

  it("indents the sources of a fact below it in text", () => {
    const dependency = (
      determinant: string,
    ): PostgresNormalizationReportTable["findings"][number] => ({
      candidate: {
        breaks: "3NF/BCNF",
        dependents: ["price"],
        determinant: [determinant],
        kind: "dependency",
        table: "sample.notes",
      },
      grade: "observed",
      redundantCells: 5,
    });

    expect(
      service.renderText({
        skipped: [],
        tables: [table({ findings: [dependency("a"), dependency("b")] })],
      }),
    ).toContain("these, so it repeats 5 times:\n    - `a`\n    - `b`\n");
  });

  it("says when there is nothing to report", () => {
    const empty = { skipped: [], tables: [] };

    expect(service.renderText(empty)).toBe("No tables were read.\n");
    expect(service.renderMarkdown(empty)).toContain("No tables were read.");
    expect(service.renderMarkdown(empty)).not.toContain("| ---");
  });
});
