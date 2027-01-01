import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../../../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";

import { FindingSentencesService } from "./finding-sentences.service";

import type {
  PostgresNormalizationFinding,
  PostgresNormalizationForeignKey,
} from "../../../../../../postgresql-normalization.types";

const TABLE = "sample.notes";

const dependency = (
  dependent: string,
  overrides: Partial<PostgresNormalizationFinding> = {},
): PostgresNormalizationFinding => ({
  candidate: {
    breaks: "3NF/BCNF",
    dependents: [dependent],
    determinant: ["finger_id"],
    kind: "dependency",
    table: TABLE,
  },
  grade: "observed",
  redundantCells: 190,
  rows: 200,
  score: 1,
  support: 20,
  ...overrides,
});

const step = (
  column: string,
  referencedTable: string,
): PostgresNormalizationForeignKey => ({
  columns: [column],
  referencedColumns: ["id"],
  referencedTable,
});

const shortcut = (
  columns: string[],
  path = [
    step("city_id", "sample.cities"),
    step("country_id", "sample.countries"),
  ],
): PostgresNormalizationFinding => ({
  candidate: {
    columns,
    kind: "shortcut-foreign-key",
    path,
    shortcut: {
      columns,
      referencedColumns: columns,
      referencedTable: "sample.countries",
    },
    table: TABLE,
  },
  grade: "observed",
  redundantCells: 200,
});

const copy: PostgresNormalizationFinding = {
  candidate: {
    column: "price",
    foreignKey: {
      columns: ["product_id"],
      referencedColumns: ["id"],
      referencedTable: "sample.products",
    },
    kind: "copied-parent-column",
    table: TABLE,
  },
  grade: "observed",
  redundantCells: 50,
};

const total: PostgresNormalizationFinding = {
  candidate: {
    childKey: {
      columns: ["note_id"],
      referencedColumns: ["id"],
      referencedTable: TABLE,
    },
    childTable: "sample.comments",
    column: "comment_count",
    kind: "stored-total",
    table: TABLE,
  },
  grade: "observed",
  redundantCells: 1,
};

describe(FindingSentencesService, () => {
  let service: FindingSentencesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(FindingSentencesService, {
      providers: [PostgresqlNormalizationReferencesService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FindingSentencesService, {
      providers: [PostgresqlNormalizationReferencesService],
    });

    expect(instance).toBeInstanceOf(FindingSentencesService);
  });

  describe("dependencies", () => {
    it("says how often one column repeats", () => {
      expect(service.list([dependency("planet_id")])).toStrictEqual([
        "`finger_id → planet_id`: `planet_id` follows from `finger_id`, so it repeats 190 times.",
      ]);
    });

    it("puts the columns of one determinant on one line", () => {
      expect(
        service.list([
          dependency("planet_id"),
          dependency("planet_name", { redundantCells: 1900 }),
          dependency("planet_sign", { redundantCells: 1 }),
        ]),
      ).toStrictEqual([
        "`finger_id → planet_id, planet_name, planet_sign`: `planet_id`, `planet_name` and `planet_sign` follow from `finger_id`, so `planet_id` repeats 190 times, `planet_name` repeats 1,900 times and `planet_sign` repeats once.",
      ]);
    });

    it("says where the opposite finding counts the repeats", () => {
      const { candidate, grade } = dependency("planet_id");

      expect(service.list([{ candidate, grade }])).toStrictEqual([
        "`finger_id → planet_id`: `planet_id` follows from `finger_id`. The repeats of `planet_id` are not counted, since those of the opposite finding already are.",
      ]);
      expect(
        service.list([{ candidate, grade }, dependency("planet_name")]),
      ).toStrictEqual([
        "`finger_id → planet_id, planet_name`: `planet_id` and `planet_name` follow from `finger_id`, so `planet_name` repeats 190 times. The repeats of `planet_id` are not counted, since those of the opposite finding already are.",
      ]);
    });

    it("gives the score of a near one, and says when only a sample was read", () => {
      expect(
        service.list([dependency("planet_id", { grade: "near", score: 0.97 })]),
      ).toStrictEqual([
        "`finger_id → planet_id`: `planet_id` almost always follows from `finger_id`, so it repeats 190 times. Its score is 0.97, where 1.00 is always.",
      ]);
      expect(
        service.list([
          dependency("planet_id", { grade: "near", score: 0.97 }),
          dependency("planet_name", { grade: "near", score: 0.9 }),
        ]),
      ).toStrictEqual([
        "`finger_id → planet_id, planet_name`: `planet_id` and `planet_name` almost always follow from `finger_id`, so `planet_id` repeats 190 times and `planet_name` repeats 190 times. Their scores are 0.97 and 0.90, where 1.00 is always.",
      ]);
      expect(
        service.list([dependency("planet_id", { grade: "sampled" })]),
      ).toStrictEqual([
        "`finger_id → planet_id`: `planet_id` follows from `finger_id`, so it repeats an estimated 190 times, judging by a sample of the rows.",
      ]);
    });

    it("estimates each count of a sample, and says it read one without counts", () => {
      const { candidate } = dependency("planet_id");

      expect(
        service.list([
          dependency("planet_id", { grade: "sampled" }),
          dependency("planet_name", { grade: "sampled", redundantCells: 1 }),
        ]),
      ).toStrictEqual([
        "`finger_id → planet_id, planet_name`: `planet_id` and `planet_name` follow from `finger_id`, so `planet_id` repeats an estimated 190 times and `planet_name` repeats an estimated 1 time, judging by a sample of the rows.",
      ]);
      expect(service.list([{ candidate, grade: "sampled" }])).toStrictEqual([
        "`finger_id → planet_id`: `planet_id` follows from `finger_id`, judging by a sample of the rows. The repeats of `planet_id` are not counted, since those of the opposite finding already are.",
      ]);
    });

    it("only suspects what no rows confirm", () => {
      const { candidate } = dependency("planet_id");

      expect(service.list([{ candidate, grade: "suspected" }])).toStrictEqual([
        "`finger_id → planet_id`: `planet_id` may follow from `finger_id`.",
      ]);
    });
  });

  describe("links", () => {
    it.each([
      [
        shortcut(["country_id"]),
        "`country_id` leads to the same row of `sample.countries` as `city_id` through `country_id` of `sample.cities`, so it repeats 200 times.",
      ],
      [
        shortcut(["country_id", "region_id"]),
        "`country_id` and `region_id` lead to the same row of `sample.countries` as `city_id` through `country_id` of `sample.cities`, so `country_id` repeats 100 times and `region_id` repeats 100 times.",
      ],
      [
        shortcut(["city_id", "country_id"]),
        "`city_id` and `country_id` lead to the same row of `sample.countries` as `city_id` through `country_id` of `sample.cities`, so `country_id` repeats 200 times.",
      ],
      [
        { ...shortcut(["city_id"]), redundantCells: 0 },
        "`city_id` leads to the same row of `sample.countries` as `city_id` through `country_id` of `sample.cities`.",
      ],
      [
        { ...copy, grade: "sampled" as const, redundantCells: 1_200_000 },
        "`price` matches `price` of the row of `sample.products` that `product_id` leads to, so it repeats an estimated 1,200,000 times, judging by a sample of the rows.",
      ],
      [
        copy,
        "`price` matches `price` of the row of `sample.products` that `product_id` leads to, so it repeats 50 times.",
      ],
      [
        total,
        "`comment_count` matches the number of rows of `sample.comments` that point to its row, so it repeats once.",
      ],
    ])("describes a confirmed one: %#", (finding, sentence) => {
      expect(service.list([finding])).toStrictEqual([sentence]);
    });

    it("names the column each step of a longer route takes", () => {
      const { candidate } = shortcut(
        ["country_id"],
        [
          step("street_id", "sample.streets"),
          step("city_id", "sample.cities"),
          step("birth_country_id", "sample.countries"),
        ],
      );

      expect(service.list([{ candidate, grade: "suspected" }])).toStrictEqual([
        "`country_id` may lead to the same row of `sample.countries` as `street_id` through `city_id` of `sample.streets` and `birth_country_id` of `sample.cities`.",
      ]);
    });

    it("gives the share of a near one, never 100%, and no count", () => {
      expect(
        service.list([
          { candidate: total.candidate, grade: "near" },
          { ...total, grade: "near", score: 0.99 },
          { ...copy, grade: "near", possibleSnapshot: true, score: 0.8 },
          { ...copy, grade: "near", sampledRows: 100, score: 0.8 },
        ]),
      ).toStrictEqual([
        "`comment_count` matches the number of rows of `sample.comments` that point to its row in most rows.",
        "`comment_count` matches the number of rows of `sample.comments` that point to its row, in 99% of the rows.",
        "`price` matches `price` of the row of `sample.products` that `product_id` leads to, in 80% of the rows. It may keep an earlier value on purpose.",
        "`price` matches `price` of the row of `sample.products` that `product_id` leads to, in 80% of the rows of a sample.",
      ]);
    });

    it("only suspects what no rows confirm", () => {
      expect(
        service.list(
          [copy, shortcut(["country_id"])].map(({ candidate }) => ({
            candidate,
            grade: "suspected" as const,
          })),
        ),
      ).toStrictEqual([
        "`price` may match `price` of the row of `sample.products` that `product_id` leads to.",
        "`country_id` may lead to the same row of `sample.countries` as `city_id` through `country_id` of `sample.cities`.",
      ]);
    });
  });

  it.each([
    [
      { column: "total", kind: "derived-column", maintained: true },
      "declared",
      "`total` is a maintained copy: Postgres or TypeORM keeps it in step.",
    ],
    [
      { column: "total", kind: "derived-column", maintained: false },
      "suspected",
      "`total` is derived from other columns, its comment says.",
    ],
    [
      { columns: ["tags"], kind: "repeated-group" },
      "suspected",
      "`tags` may hold several values in one cell.",
    ],
    [
      { columns: ["phone_1", "phone_2"], kind: "repeated-group" },
      "suspected",
      "`phone_1` and `phone_2` may hold one list, spread over columns.",
    ],
    [
      {
        determinant: ["a"],
        kind: "independent-lists",
        lists: [["b"], ["c", "d"]],
      },
      "observed",
      "For each `a`, every `b` appears with every `c` and `d`, so 20 cells repeat.",
    ],
    [
      {
        determinant: ["a"],
        kind: "independent-lists",
        lists: [["b"], ["c"]],
      },
      "suspected",
      "For each `a`, every `b` may appear with every `c`.",
    ],
  ] as const)("describes %o", (candidate, grade, sentence) => {
    const shared = { grade, table: TABLE };
    const finding: PostgresNormalizationFinding = {
      candidate:
        candidate.kind === "independent-lists"
          ? {
              ...candidate,
              determinant: [...candidate.determinant],
              lists: [[...candidate.lists[0]], [...candidate.lists[1]]],
              table: TABLE,
            }
          : candidate.kind === "repeated-group"
            ? { ...candidate, columns: [...candidate.columns], table: TABLE }
            : { ...candidate, table: TABLE },
      grade: shared.grade,
      ...(grade === "observed" ? { redundantCells: 20 } : {}),
    };

    expect(service.list([finding])).toStrictEqual([sentence]);
  });

  it("quotes names holding a backtick or a line break", () => {
    expect(service.quote("plain")).toBe("`plain`");
    expect(service.quote("a`b")).toBe("``a`b``");
    expect(service.quote("`a``b")).toBe("``` `a``b ```");
    expect(service.quote("a\nb")).toBe("`a b`");
  });
});
