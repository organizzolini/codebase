import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationFormService } from "./postgresql-normalization-form.service";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationEvidence,
  PostgresNormalizationVerdict,
} from "./postgresql-normalization-form.types";

const NAME = "sample.notes";

const table = (
  columns: string[],
  uniqueKeys: string[][],
  overrides: Partial<PostgresNormalizationTable> = {},
): PostgresNormalizationTable => ({
  columns: columns.map((name) => ({
    generated: name === "generated",
    name,
    nullable: false,
    type: "text",
  })),
  estimatedRows: 100,
  foreignKeys: [],
  name: NAME,
  uniqueKeys,
  ...overrides,
});

const dependency = (
  determinant: string[],
  dependent: string,
): PostgresNormalizationCandidate => ({
  breaks: "3NF/BCNF",
  dependents: [dependent],
  determinant,
  kind: "dependency",
  table: NAME,
});

const shortcut = (
  columns: string[],
  first: string[],
): PostgresNormalizationCandidate => ({
  columns,
  kind: "shortcut-foreign-key",
  path: [
    {
      columns: first,
      referencedColumns: ["id"],
      referencedTable: "sample.cities",
    },
    {
      columns: ["country_id"],
      referencedColumns: ["id"],
      referencedTable: "sample.countries",
    },
  ],
  shortcut: {
    columns,
    referencedColumns: ["id"],
    referencedTable: "sample.countries",
  },
  table: NAME,
});

const find = (
  candidate: PostgresNormalizationCandidate,
  grade: PostgresNormalizationFinding["grade"] = "observed",
): PostgresNormalizationFinding => ({ candidate, grade });

/** One column left out of the tests. */
const UNTESTED = [{ columns: ["a"], reason: "a reason", table: NAME }];

describe(PostgresqlNormalizationFormService, () => {
  let service: PostgresqlNormalizationFormService;

  const judge = (
    evidence: Partial<PostgresNormalizationEvidence> &
      Pick<PostgresNormalizationEvidence, "table">,
  ): PostgresNormalizationVerdict =>
    service.judge({
      findings: [],
      schemaOnly: false,
      skipped: [],
      undecided: false,
      ...evidence,
    });

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationFormService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationFormService,
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationFormService);
  });

  describe("broken rules", () => {
    const wide = table(["id", "a", "b", "c", "d"], [["id"], ["a", "b"]]);

    it.each([
      ["part of a key determines a column of none", [["a"], "c"], "1NF"],
      ["a column of no key determines another", [["c"], "d"], "2NF"],
      [
        "a whole key's part and another column determine",
        [["a", "c"], "d"],
        "2NF",
      ],
      ["a column of a key is determined", [["c"], "b"], "3NF"],
    ] as const)("%s", (_, [determinant, dependent], normalForm) => {
      expect(
        judge({
          findings: [find(dependency([...determinant], dependent))],
          table: wide,
        }),
      ).toStrictEqual({ normalForm });
    });

    it("gives the lowest form, whatever the order", () => {
      const findings = [
        find(dependency(["c"], "b")),
        find(dependency(["a"], "c")),
        find(dependency(["c"], "d")),
      ];

      expect(judge({ findings, table: wide })).toStrictEqual({
        normalForm: "1NF",
      });
      expect(
        judge({ findings: findings.toReversed(), table: wide }),
      ).toStrictEqual({ normalForm: "1NF" });
    });

    it.each([
      ["2NF", ["d"], ["c"]],
      ["1NF", ["d"], ["a"]],
      ["3NF", ["b"], ["c"]],
      ["2NF", ["b", "d"], ["c"]],
    ] as const)(
      "reads a shortcut as a dependency on the path's first key: %s",
      (normalForm, columns, first) => {
        expect(
          judge({
            findings: [find(shortcut([...columns], [...first]))],
            table: wide,
          }),
        ).toStrictEqual({ normalForm });
      },
    );

    it("breaks nothing where the path starts from a whole key", () => {
      expect(
        judge({ findings: [find(shortcut(["d"], ["id"]))], table: wide }),
      ).toStrictEqual({ normalForm: "4NF" });
    });

    it("ends at BCNF with independent lists", () => {
      expect(
        judge({
          findings: [
            find({
              determinant: ["a"],
              kind: "independent-lists",
              lists: [["b"], ["c"]],
              table: NAME,
            }),
          ],
          table: table(["a", "b", "c"], [["a", "b", "c"]]),
        }),
      ).toStrictEqual({ normalForm: "BCNF" });
    });

    it.each(["declared", "sampled"] as const)("counts %s findings", (grade) => {
      expect(
        judge({ findings: [find(dependency(["c"], "d"), grade)], table: wide }),
      ).toStrictEqual({ normalForm: "2NF" });
    });

    it.each(["near", "suspected"] as const)("ignores %s findings", (grade) => {
      expect(
        judge({ findings: [find(dependency(["c"], "d"), grade)], table: wide }),
      ).toStrictEqual({ normalForm: "4NF" });
    });

    it("ignores kinds that break no form", () => {
      expect(
        judge({
          findings: [
            find({ columns: ["c"], kind: "repeated-group", table: NAME }),
            find({
              column: "d",
              kind: "derived-column",
              maintained: true,
              table: NAME,
            }),
          ],
          table: wide,
        }),
      ).toStrictEqual({ normalForm: "4NF" });
    });
  });

  describe("without a violation", () => {
    const lists = table(
      ["a", "b", "c", "created_at", "generated"],
      [["a", "b", "c"]],
    );
    it("is 4NF with a key of one column", () => {
      expect(
        judge({
          skipped: UNTESTED,
          table: table(["id", "a", "b", "c"], [["id"], ["a", "b", "c"]]),
        }),
      ).toStrictEqual({ normalForm: "4NF" });
    });

    it("is 4NF where lists were tested, and BCNF where they were not", () => {
      expect(judge({ table: lists })).toStrictEqual({ normalForm: "4NF" });
      expect(judge({ skipped: UNTESTED, table: lists })).toStrictEqual({
        normalForm: "BCNF",
      });
    });

    it.each([
      ["a column outside the key", [["a", "b", "c"]], ["a", "b", "c", "d"]],
      ["a key of 2 columns", [["a", "b"]], ["a", "b"]],
    ])("is 4NF with %s, where lists cannot be", (_, keys, columns) => {
      expect(
        judge({ skipped: UNTESTED, table: table(columns, keys) }),
      ).toStrictEqual({ normalForm: "4NF" });
    });
  });

  describe("without a form", () => {
    const plain = table(["id", "a", "b"], [["id"]]);

    it.each([
      ["schema only", { schemaOnly: true, table: plain }],
      ["no unique key", { table: table(["a"], []) }],
      ["no rows", { table: { ...plain, estimatedRows: 0 } }],
      [
        "not tested",
        { skipped: [{ reason: "a reason", table: NAME }], table: plain },
      ],
      [
        "not tested",
        {
          skipped: [{ reason: "a reason", table: NAME }],
          table: { ...plain, estimatedRows: 0 },
        },
      ],
      [
        "no rows",
        {
          skipped: [...UNTESTED, { reason: "it holds no rows", table: NAME }],
          table: { ...plain, estimatedRows: 0 },
        },
      ],
      ["undecided", { table: plain, undecided: true }],
      ["undecided", { skipped: UNTESTED, table: plain, undecided: true }],
    ] as const)("says %s", (unjudged, evidence) => {
      expect(judge(evidence)).toStrictEqual({ unjudged });
    });

    it("names the form a shortcut broke, though no dependency was decided", () => {
      expect(
        judge({
          findings: [find(shortcut(["a"], ["b"]))],
          table: plain,
          undecided: true,
        }),
      ).toStrictEqual({ normalForm: "2NF" });
    });

    it("names the form a canceled table already broke", () => {
      expect(
        judge({
          findings: [find(dependency(["a"], "b"))],
          skipped: [{ reason: "a reason", table: NAME }],
          table: plain,
        }),
      ).toStrictEqual({ normalForm: "2NF" });
    });
  });
});
