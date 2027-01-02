import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { POSTGRES_NORMALIZATION_LATE_REASON } from "../postgresql-normalization-query/postgresql-normalization-query.constants";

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
    nullable: false,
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
      breaks: "3NF/BCNF",
      dependents: [dependent],
      determinant: [determinant],
      kind: "dependency",
      table: NAME,
    },
    { redundantCells: 190, rows: 200, score: 1, support: 20, ...overrides },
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
    service.build(
      { skipped: [], tables },
      { findings, refuted: [], skipped },
      { schemaOnly, undecided: [] },
    );

  /** Each table of a report, without its columns and findings. */
  const sumUp = (
    ...parameters: Parameters<typeof build>
  ): Record<string, unknown>[] =>
    build(...parameters).tables.map((one) =>
      Object.fromEntries(
        Object.entries(one).filter(
          ([property]) => property !== "columns" && property !== "findings",
        ),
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
        { cells: 800, name: NAME, normalForm: "4NF", redundantCells: 0 },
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
          { cells: 800, name: NAME, normalForm: "2NF", redundantCells: 245 },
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
        { cells: 800, name: NAME, normalForm: "4NF", redundantCells: 0 },
      ]);
    });

    it("lets a doubted finding count toward nothing, and keeps it in the record", () => {
      const doubts = { blank: false, prose: ["finger_id"] };
      const doubted = [
        dependency("finger_id", "planet_id", { doubts }),
        { ...copy("planet_name", 50), doubts },
      ];
      const report = build([fingerings], doubted);

      expect(report.tables).toMatchObject([
        { normalForm: "4NF", redundantCells: 0 },
      ]);
      expect(report.tables[0]?.findings).toHaveLength(2);
      expect(
        service.parseJson(service.renderJson(report)).tables[0]?.findings[0],
      ).toMatchObject({ doubts });
    });

    it("spreads the count of independent lists over their columns", () => {
      const lists = find(
        {
          determinant: ["a"],
          kind: "independent-lists",
          lists: [["b"], ["c"]],
          table: NAME,
        },
        { redundantCells: 20 },
      );

      expect(
        sumUp(
          [table(["a", "b", "c"], { uniqueKeys: [["a", "b", "c"]] })],
          [lists, copy("b", 15)],
        ),
      ).toMatchObject([{ normalForm: "BCNF", redundantCells: 25 }]);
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
          findings: [{ redundantCells: 950 }, { redundantCells: 9950 }],
          redundantCells: 10_900,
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
        { cells: 800, name: NAME, normalForm: "2NF", redundantCells: 190 },
      ]);
    });

    it("says of a table late after an undecided column that no dependency was decided", () => {
      const report = service.build(
        { skipped: [], tables: [fingerings] },
        {
          findings: [],
          refuted: [],
          skipped: [
            {
              columns: ["planet_id"],
              reason: POSTGRES_NORMALIZATION_LATE_REASON,
              table: NAME,
            },
          ],
        },
        { schemaOnly: false, undecided: [NAME] },
      );

      expect(service.renderText(report))
        .toBe(`\`${NAME}\`: not judged, no dependency was decided. Repeated cells: none confirmed.

Not tested
- some of its tests, since a table gets 2 minutes: \`${NAME}\` (\`planet_id\`)
`);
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

  describe("what later reports compare with", () => {
    it("names every column, with those that no deployed table has yet", () => {
      const skipped = [
        { columns: ["tone", "id"], reason: "a reason", table: NAME },
        { columns: ["other"], reason: "a reason", table: "sample.others" },
      ];

      expect(
        build([fingerings], [], { skipped }).tables.map(
          ({ columns }) => columns,
        ),
      ).toStrictEqual([
        ["finger_id", "id", "planet_id", "planet_name", "tone"],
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
      const report = service.build(
        { skipped, tables },
        { findings: [], refuted: [], skipped },
        { schemaOnly: false, undecided: [] },
      );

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

  describe("recorded formats", () => {
    const findings = [
      dependency("finger_id", "planet_id"),
      dependency("finger_id", "planet_name", { grade: "near", score: 0.997 }),
      shortcut,
      maintained,
      copy("planet_name", 50),
      group("phones"),
      find(
        {
          childKey: KEY,
          childTable: "sample.notes",
          column: "note_count",
          kind: "stored-total",
          table: NAME,
        },
        { grade: "near", possibleSnapshot: true },
      ),
      find(
        {
          determinant: ["a"],
          kind: "independent-lists",
          lists: [["b"], ["c"]],
          table: NAME,
        },
        { redundantCells: 20 },
      ),
    ];
    const skipped = [{ columns: ["a", "b"], reason: "a reason", table: NAME }];

    /** The same rules over a few rows more or less. */
    const grow = (rows: number): PostgresNormalizationReport =>
      build(
        [{ ...fingerings, estimatedRows: rows }],
        [
          dependency("finger_id", "planet_id", {
            redundantCells: rows - 10,
            rows,
            support: rows / 10,
          }),
        ],
      );

    it("reads back what it wrote, its counts rounded", () => {
      const report = build([fingerings], findings, { skipped });
      const json = service.renderJson(report);
      const read = service.parseJson(json);

      expect(read.skipped).toStrictEqual(report.skipped);
      expect(
        read.tables.flatMap((one) =>
          one.findings.map(({ candidate }) => candidate),
        ),
      ).toStrictEqual(
        report.tables.flatMap((one) =>
          one.findings.map(({ candidate }) => candidate),
        ),
      );
      expect(read.tables).toMatchObject([
        { cells: 800, normalForm: "2NF", redundantCells: 270 },
      ]);
      expect(service.renderJson(read)).toBe(json);
      expect(json.endsWith("}\n")).toBe(true);
    });

    it("rounds counts to two digits, and scores down to two decimals", () => {
      const report = build(
        [{ ...fingerings, estimatedRows: 12_345 }],
        [
          dependency("finger_id", "planet_id", {
            grade: "near",
            redundantCells: 12_345,
            rows: 12_351,
            score: 0.997,
            support: 14.49,
          }),
          dependency("finger_id", "planet_name", {
            grade: "near",
            score: 0.29,
          }),
        ],
      );

      expect(
        service.parseJson(service.renderJson(report)).tables,
      ).toMatchObject([
        {
          cells: 49_000,
          findings: [
            { redundantCells: 12_000, rows: 12_000, score: 0.99, support: 14 },
            { score: 0.29 },
          ],
        },
      ]);
    });

    it("writes no fraction of a cell or a row", () => {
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

      expect(
        service.parseJson(service.renderJson(report)).tables,
      ).toMatchObject([
        {
          findings: [{ redundantCells: 7, rows: 3, sampledRows: 3 }],
          redundantCells: 7,
        },
      ]);
    });

    it("does not change with a few rows", () => {
      const [before, after] = [grow(10_010), grow(10_030)];

      expect(service.renderJson(after)).toBe(service.renderJson(before));
      expect(service.renderMarkdown(after)).toBe(
        service.renderMarkdown(before),
      );
      expect(service.renderText(after)).toBe(service.renderText(before));
    });

    it("writes JSON as oxfmt does, a short array on one line", () => {
      const long = Array.from({ length: 9 }, (_, index) => `column_${index}`);
      const json = service.renderJson(
        build([], [], {
          skipped: [
            { columns: ["a", 'b"], ['], reason: "a reason", table: NAME },
            { columns: long, reason: "another", table: NAME },
          ],
        }),
      );

      expect(json).toBe(String.raw`{
  "skipped": [
    {
      "columns": ["a", "b\"], ["],
      "reason": "a reason",
      "table": "sample.fingerings"
    },
    {
      "columns": [
${long.map((column) => `        "${column}"`).join(",\n")}
      ],
      "reason": "another",
      "table": "sample.fingerings"
    }
  ],
  "tables": []
}
`);
    });

    it("writes a pair of lists as oxfmt does", () => {
      const write = (left: string[], right: string[]): string =>
        service.renderJson(
          build(
            [fingerings],
            [
              find({
                determinant: ["a"],
                kind: "independent-lists",
                lists: [left, right],
                table: NAME,
              }),
            ],
          ),
        );

      expect(write(["b"], ["c", "d"])).toContain(
        '"lists": [["b"], ["c", "d"]]',
      );
      expect(write(["b", "c"], ["d", "e"])).toContain(`"lists": [
              ["b", "c"],
              ["d", "e"]
            ]`);
    });

    it("refuses what is no report", () => {
      expect(() => service.parseJson('{"tables": [{"name": 1}]}')).toThrow(
        "expected string",
      );
    });

    it("names the form and the repeats in Markdown and text", () => {
      const report = build([fingerings], findings, { skipped });

      expect(service.renderMarkdown(report)).toContain(
        "| `sample.fingerings` | no violation found up to 2NF | 270 (34%)      |",
      );
      expect(service.renderText(report)).toContain(
        "`planet_id` follows from `finger_id` through `planet_id` of `sample.fingers`, so it repeats 200 times.",
      );
    });
  });
});
