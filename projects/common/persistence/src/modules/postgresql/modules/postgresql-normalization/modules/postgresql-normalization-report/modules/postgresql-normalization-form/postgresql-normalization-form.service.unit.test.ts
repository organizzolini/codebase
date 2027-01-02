import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { PostgresqlNormalizationFactsService } from "../postgresql-normalization-facts/postgresql-normalization-facts.service";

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

const PROVIDERS = [
  PostgresqlNormalizationFactsService,
  PostgresqlNormalizationReferencesService,
];

const table = (
  columns: string[],
  uniqueKeys: string[][],
  overrides: Partial<PostgresNormalizationTable> = {},
): PostgresNormalizationTable => ({
  columns: columns.map((name) => ({
    generated: name === "generated",
    name,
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
      candidates: [],
      findings: [],
      refuted: new Set(["dependency"]),
      schemaOnly: false,
      skipped: [],
      ...evidence,
    });

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationFormService,
      {
        providers: PROVIDERS,
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationFormService,
      {
        providers: PROVIDERS,
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationFormService);
  });

  describe("broken rules", () => {
    const wide = table(["id", "a", "b", "c", "d"], [["id"], ["a", "b"]]);

    it.each([
      [
        "part of a key determines a column of none",
        [["a"], "c"],
        "First Normal Form",
      ],
      [
        "a column of no key determines another",
        [["c"], "d"],
        "Second Normal Form",
      ],
      [
        "a whole key's part and another column determine",
        [["a", "c"], "d"],
        "Second Normal Form",
      ],
      ["a column of a key is determined", [["c"], "b"], "Third Normal Form"],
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
        normalForm: "First Normal Form",
      });
      expect(
        judge({ findings: findings.toReversed(), table: wide }),
      ).toStrictEqual({
        normalForm: "First Normal Form",
      });
    });

    it.each([
      ["Second Normal Form", ["d"], ["c"]],
      ["First Normal Form", ["d"], ["a"]],
      ["Third Normal Form", ["b"], ["c"]],
      ["Second Normal Form", ["b", "d"], ["c"]],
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
      ).toStrictEqual({
        normalForm: "Fourth Normal Form",
      });
    });

    it.each([
      [
        "Boyce-Codd Normal Form",
        [
          ["a", "b"],
          ["a", "c"],
        ],
      ],
      [
        "Fourth Normal Form",
        [
          ["a", "b"],
          ["a", "c"],
          ["b", "c"],
        ],
      ],
    ] as const)(
      "ends at the %s with a join of these parts: %j",
      (normalForm, components) => {
        const joined = components.map((component) => [...component]);

        expect(
          judge({
            findings: [
              find({
                components: joined,
                kind: "join-dependency",
                table: NAME,
              }),
            ],
            table: table(["a", "b", "c"], [["a", "b", "c"]]),
          }),
        ).toStrictEqual({ normalForm });
      },
    );

    it.each(["declared", "sampled"] as const)("counts %s findings", (grade) => {
      expect(
        judge({ findings: [find(dependency(["c"], "d"), grade)], table: wide }),
      ).toStrictEqual({ normalForm: "Second Normal Form" });
    });

    it.each(["near", "suspected"] as const)("ignores %s findings", (grade) => {
      expect(
        judge({ findings: [find(dependency(["c"], "d"), grade)], table: wide }),
      ).toStrictEqual({ normalForm: "Fourth Normal Form" });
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
      ).toStrictEqual({ normalForm: "Fourth Normal Form" });
    });
  });

  describe("without a violation", () => {
    const whole = table(
      ["a", "b", "c", "created_at", "generated"],
      [["a", "b", "c"]],
    );

    it.each([
      ["keys of one column", table(["id", "a", "b", "c"], [["id"], ["a"]])],
      ["two columns", table(["a", "b", "created_at"], [["a", "b"]])],
    ])("is the Fifth Normal Form with %s, whatever was tested", (_, plain) => {
      expect(judge({ skipped: UNTESTED, table: plain })).toStrictEqual({
        normalForm: "Fifth Normal Form",
      });
    });

    it("is the Fifth Normal Form when the rows contradict every join", () => {
      expect(
        judge({ refuted: new Set(["join-dependency"]), table: whole }),
      ).toStrictEqual({
        normalForm: "Fifth Normal Form",
      });
    });

    it("is the Boyce-Codd Normal Form when joins were not tested", () => {
      expect(judge({ table: whole })).toStrictEqual({
        normalForm: "Boyce-Codd Normal Form",
      });
    });

    it("is the Fourth Normal Form beside a key of one column", () => {
      expect(
        judge({ table: table(["id", "a", "b", "c"], [["id"], ["a", "b"]]) }),
      ).toStrictEqual({
        normalForm: "Fourth Normal Form",
      });
    });
  });

  describe("without a form", () => {
    const plain = table(["id", "a", "b"], [["id"]]);

    it.each<
      [
        string,
        Partial<PostgresNormalizationEvidence> &
          Pick<PostgresNormalizationEvidence, "table">,
      ]
    >([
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
      ["undecided", { refuted: new Set<string>(), table: plain }],
      [
        "undecided",
        { refuted: new Set<string>(), skipped: UNTESTED, table: plain },
      ],
    ])("says %s", (unjudged, evidence) => {
      expect(judge(evidence)).toStrictEqual({ unjudged });
    });

    it("names the form a shortcut broke, though no dependency was decided", () => {
      expect(
        judge({
          findings: [find(shortcut(["a"], ["b"]))],
          refuted: new Set(),
          table: plain,
        }),
      ).toStrictEqual({ normalForm: "Second Normal Form" });
    });

    it.each([
      [
        "nothing is left to try",
        table(["id", "a"], [["id"]]),
        [],
        "Fifth Normal Form",
      ],
      [
        "a join is open",
        table(["a", "b"], [["a", "b"]]),
        ["join-dependency"],
        undefined,
      ],
    ] as const)(
      "without contradiction says what it can when %s",
      (_, one, kinds, normalForm) => {
        expect(
          judge({
            candidates: kinds.map((kind) => ({
              components: [],
              kind,
              table: NAME,
            })),
            refuted: new Set(),
            table: one,
          }),
        ).toStrictEqual(
          normalForm === undefined ? { unjudged: "undecided" } : { normalForm },
        );
      },
    );

    it("names the form a canceled table already broke", () => {
      expect(
        judge({
          findings: [find(dependency(["a"], "b"))],
          skipped: [{ reason: "a reason", table: NAME }],
          table: plain,
        }),
      ).toStrictEqual({ normalForm: "Second Normal Form" });
    });
  });
});
