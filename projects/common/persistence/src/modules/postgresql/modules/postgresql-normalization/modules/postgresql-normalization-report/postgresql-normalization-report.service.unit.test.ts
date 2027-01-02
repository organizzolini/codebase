import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";

import { PostgresqlNormalizationFactsService } from "./modules/postgresql-normalization-facts/postgresql-normalization-facts.service";
import { PostgresqlNormalizationFormService } from "./modules/postgresql-normalization-form/postgresql-normalization-form.service";
import { FindingSentencesService } from "./modules/postgresql-normalization-render/modules/finding-sentences/finding-sentences.service";
import { PostgresqlNormalizationRenderService } from "./modules/postgresql-normalization-render/postgresql-normalization-render.service";
import { PostgresqlNormalizationReportService } from "./postgresql-normalization-report.service";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationReport,
  PostgresNormalizationSkip,
  PostgresNormalizationTable,
} from "../../postgresql-normalization.types";

const NAME = "sample.fingerings";

const KEY = {
  columns: ["finger_id"],
  referencedColumns: ["id"],
  referencedTable: "sample.fingers",
};

const table = (
  columns: string[],
  overrides: Partial<PostgresNormalizationTable> = {},
): PostgresNormalizationTable => ({
  columns: columns.map((name) => ({
    generated: false,
    name,
    type: "text",
  })),
  estimatedRows: 200,
  foreignKeys: [],
  name: NAME,
  uniqueKeys: [["id"]],
  ...overrides,
});

const fingerings = table(["id", "finger_id", "planet_id", "planet_name"]);

const find = (
  candidate: PostgresNormalizationCandidate,
  overrides: Partial<PostgresNormalizationFinding> = {},
): PostgresNormalizationFinding => ({
  candidate,
  grade: "observed",
  ...overrides,
});

const dependency = (
  determinant: string,
  dependent: string,
  overrides: Partial<PostgresNormalizationFinding> = {},
): PostgresNormalizationFinding =>
  find(
    {
      dependents: [dependent],
      determinant: [determinant],
      kind: "dependency",
      table: NAME,
    },
    { redundantCells: 190, rows: 200, score: 1, ...overrides },
  );

const copy = (
  column: string,
  redundantCells: number,
): PostgresNormalizationFinding =>
  find(
    { column, foreignKey: KEY, kind: "copied-parent-column", table: NAME },
    { redundantCells },
  );

const group = (column: string): PostgresNormalizationFinding =>
  find(
    { columns: [column], kind: "repeated-group", table: NAME },
    { grade: "suspected" },
  );

const shortcut = find(
  {
    columns: ["planet_id"],
    kind: "shortcut-foreign-key",
    path: [KEY, { ...KEY, columns: ["planet_id"] }],
    shortcut: { ...KEY, columns: ["planet_id"] },
    table: NAME,
  },
  { redundantCells: 195 },
);

const maintained = find(
  { column: "total", kind: "derived-column", maintained: true, table: NAME },
  { grade: "declared" },
);

describe(PostgresqlNormalizationReportService, () => {
  let service: PostgresqlNormalizationReportService;

  const build = (
    tables: PostgresNormalizationTable[],
    findings: PostgresNormalizationFinding[] = [],
    {
      schemaOnly = false,
      skipped = [],
    }: { schemaOnly?: boolean; skipped?: PostgresNormalizationSkip[] } = {},
  ): PostgresNormalizationReport =>
    service.build({
      candidates: [],
      counted: { skipped: [], tables },
      findings,
      // Enough to decide that each table breaks no rule that was not found.
      refuted: new Map(
        tables.map(({ name }) => [name, new Set(["dependency" as const])]),
      ),
      schemaOnly,
      skipped,
    });

  /** Each table of a report, without its findings. */
  const sumUp = (
    ...parameters: Parameters<typeof build>
  ): Record<string, unknown>[] =>
    build(...parameters).tables.map((one) =>
      Object.fromEntries(
        Object.entries(one).filter(([property]) => property !== "findings"),
      ),
    );

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationReportService,
      {
        providers: [
          PostgresqlNormalizationFactsService,
          PostgresqlNormalizationFormService,
          PostgresqlNormalizationRenderService,
          FindingSentencesService,
          PostgresqlNormalizationReferencesService,
        ],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationReportService,
      {
        providers: [
          PostgresqlNormalizationFactsService,
          PostgresqlNormalizationFormService,
          PostgresqlNormalizationRenderService,
          FindingSentencesService,
          PostgresqlNormalizationReferencesService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationReportService);
  });

  describe("cells", () => {
    it("counts none in a clean table", () => {
      expect(sumUp([fingerings])).toStrictEqual([
        {
          cells: 800,
          name: NAME,
          normalForm: "Fifth Normal Form",
          redundantCells: 0,
        },
      ]);
    });

    it("counts a cell repeated by two findings once, at the larger count", () => {
      const findings = [
        dependency("finger_id", "planet_id"),
        shortcut,
        copy("planet_id", 100),
        copy("planet_name", 50),
      ];

      for (const order of [findings, findings.toReversed()]) {
        expect(sumUp([fingerings], order)).toStrictEqual([
          {
            cells: 800,
            name: NAME,
            normalForm: "Second Normal Form",
            redundantCells: 250,
          },
        ]);
      }
    });

    it("leaves near and suspected findings out", () => {
      expect(
        sumUp(
          [fingerings],
          [
            dependency("finger_id", "planet_id", { grade: "near" }),
            group("planet_name"),
          ],
        ),
      ).toStrictEqual([
        {
          cells: 800,
          name: NAME,
          normalForm: "Fifth Normal Form",
          redundantCells: 0,
        },
      ]);
    });

    it("lets a finding from free text count toward nothing, and keeps it", () => {
      const freeText = ["finger_id"];
      const report = build(
        [fingerings],
        [
          dependency("finger_id", "planet_id", { freeText }),
          { ...copy("planet_name", 50), freeText },
        ],
      );

      expect(report.tables).toMatchObject([
        {
          findings: [{ freeText }, { freeText }],
          normalForm: "Fifth Normal Form",
          redundantCells: 0,
        },
      ]);
    });

    it("spreads the count of a join over its columns", () => {
      const join = find(
        {
          components: [
            ["a", "b"],
            ["a", "c"],
          ],
          kind: "join-dependency",
          table: NAME,
        },
        { redundantCells: 30 },
      );

      expect(
        sumUp(
          [table(["a", "b", "c"], { uniqueKeys: [["a", "b", "c"]] })],
          [join, copy("b", 15)],
        ),
      ).toMatchObject([
        { normalForm: "Boyce-Codd Normal Form", redundantCells: 30 },
      ]);
    });

    it("scales a sample's count by the rows sampled, not by those tested", () => {
      const large = { ...fingerings, estimatedRows: 10_000 };
      const sampled = { grade: "sampled" as const, sampledRows: 200 };
      const findings = [
        // Nine in ten rows of the sample have no finger.
        dependency("finger_id", "planet_id", {
          ...sampled,
          redundantCells: 19,
          rows: 20,
        }),
        dependency("planet_id", "planet_name", {
          ...sampled,
          redundantCells: 199,
        }),
      ];

      expect(build([large], findings).tables).toMatchObject([
        {
          findings: [{ redundantCells: 950 }, { redundantCells: 10_000 }],
          redundantCells: 11_000,
        },
      ]);
    });

    it("counts no column that a shortcut's path starts from", () => {
      const key = { ...KEY, columns: ["planet_id", "finger_id"] };
      const composite = find(
        {
          columns: ["finger_id", "planet_name"],
          kind: "shortcut-foreign-key",
          path: [key, KEY],
          shortcut: { ...KEY, columns: ["finger_id", "planet_name"] },
          table: NAME,
        },
        { redundantCells: 200 },
      );

      expect(
        sumUp([fingerings], [composite, copy("planet_name", 150)]),
      ).toMatchObject([{ redundantCells: 200 }]);
    });

    it.each([
      ["no rows", { ...fingerings, estimatedRows: 0 }, {}, {}],
      ["schema only", fingerings, { schemaOnly: true }, { cells: 800 }],
      [
        "not tested",
        fingerings,
        { skipped: [{ reason: "a reason", table: NAME }] },
        { cells: 800 },
      ],
    ] as const)(
      "counts nothing where no rows were tested: %s",
      (unjudged, one, options, cells) => {
        expect(
          sumUp([one], [], {
            ...options,
            skipped: "skipped" in options ? [...options.skipped] : [],
          }),
        ).toStrictEqual([{ ...cells, name: NAME, unjudged }]);
      },
    );

    it("keeps what a canceled table already counted", () => {
      expect(
        sumUp([fingerings], [dependency("finger_id", "planet_id")], {
          skipped: [{ reason: "a reason", table: NAME }],
        }),
      ).toStrictEqual([
        {
          cells: 800,
          name: NAME,
          normalForm: "Second Normal Form",
          redundantCells: 190,
        },
      ]);
    });

    it("counts a table without a key", () => {
      expect(sumUp([{ ...fingerings, uniqueKeys: [] }])).toStrictEqual([
        {
          cells: 800,
          name: NAME,
          redundantCells: 0,
          unjudged: "no unique key",
        },
      ]);
    });
  });

  describe("order", () => {
    it("sorts findings by certainty, kind, and columns, whatever comes first", () => {
      const sorted = [
        dependency("finger_id", "planet_id"),
        dependency("finger_id", "planet_name"),
        dependency("planet_id", "planet_name"),
        shortcut,
        maintained,
        dependency("planet_name", "finger_id", { grade: "near" }),
        group("phone2"),
        group("phone10"),
      ];

      for (const findings of [sorted, sorted.toReversed()]) {
        expect(
          build([fingerings], findings).tables.flatMap((one) =>
            one.findings.map(({ candidate }) => candidate),
          ),
        ).toStrictEqual(sorted.map(({ candidate }) => candidate));
      }
    });

    it("sorts tables and skipped entries, and lists equal entries once", () => {
      const skipped = [
        { reason: "b reason", table: "sample.a" },
        { columns: ["b"], reason: "a reason", table: "sample.b" },
        { columns: ["a"], reason: "a reason", table: "sample.b" },
        { reason: "a reason", table: "sample.a" },
      ];
      const tables = [
        { ...fingerings, name: "sample.b" },
        { ...fingerings, name: "sample.a" },
      ];
      const report = service.build({
        candidates: [],
        counted: { skipped, tables },
        findings: [],
        refuted: new Map(),
        schemaOnly: false,
        skipped,
      });

      expect(report.skipped).toStrictEqual([
        { reason: "a reason", table: "sample.a" },
        { columns: ["a"], reason: "a reason", table: "sample.b" },
        { columns: ["b"], reason: "a reason", table: "sample.b" },
        { reason: "b reason", table: "sample.a" },
      ]);
      expect(report.tables.map(({ name }) => name)).toStrictEqual([
        "sample.a",
        "sample.b",
      ]);
    });
  });

  describe("rounding", () => {
    it("rounds counts to two digits, and scores down to two decimals", () => {
      const report = build(
        [{ ...fingerings, estimatedRows: 12_345 }],
        [
          dependency("finger_id", "planet_id", {
            grade: "near",
            redundantCells: 12_345,
            rows: 12_351,
            score: 0.997,
          }),
          dependency("finger_id", "planet_name", {
            grade: "near",
            score: 0.29,
          }),
        ],
      );

      expect(report.tables).toMatchObject([
        {
          cells: 49_000,
          findings: [
            { redundantCells: 12_000, rows: 12_000, score: 0.99 },
            { score: 0.29 },
          ],
        },
      ]);
    });

    it("leaves no fraction of a cell or a row", () => {
      const report = build(
        [{ ...fingerings, estimatedRows: 10 }],
        [
          dependency("finger_id", "planet_id", {
            grade: "sampled",
            redundantCells: 2,
            rows: 3,
            sampledRows: 3,
          }),
        ],
      );

      expect(report.tables).toMatchObject([
        {
          findings: [{ redundantCells: 7, rows: 3, sampledRows: 3 }],
          redundantCells: 7,
        },
      ]);
    });

    it("does not change with a few rows", () => {
      const [before, after] = [10_010, 10_030].map((rows) =>
        build(
          [{ ...fingerings, estimatedRows: rows }],
          [
            dependency("finger_id", "planet_id", {
              redundantCells: rows - 10,
              rows,
            }),
          ],
        ),
      );

      expect(after).toStrictEqual(before);
    });
  });

  it("renders the form, the repeats, and each fact in Markdown", () => {
    const markdown = service.renderMarkdown(
      build([fingerings], [shortcut, copy("planet_name", 50)]),
    );

    expect(markdown).toMatch(
      /\| `sample\.fingerings` \| no violation found up to Second Normal Form \| 250 \(31%\) *\| 2 fully/u,
    );
    expect(markdown).toMatch(
      /\| `planet_id` follows from `finger_id` through `planet_id` of `sample\.fingers` *\| 200 times \|/u,
    );
  });
});
