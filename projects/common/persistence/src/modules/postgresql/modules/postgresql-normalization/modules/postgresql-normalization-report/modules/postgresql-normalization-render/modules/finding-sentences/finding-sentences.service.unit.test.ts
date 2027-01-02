import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../../../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { PostgresqlNormalizationFactsService } from "../../../postgresql-normalization-facts/postgresql-normalization-facts.service";

import { FindingSentencesService } from "./finding-sentences.service";

import type {
  PostgresNormalizationFinding,
  PostgresNormalizationForeignKey,
} from "../../../../../../postgresql-normalization.types";

const TABLE = "sample.notes";

const dependency = (
  dependent: string,
  overrides: Partial<PostgresNormalizationFinding> = {},
  determinant = ["finger_id"],
): PostgresNormalizationFinding => ({
  candidate: {
    dependents: [dependent],
    determinant,
    kind: "dependency",
    table: TABLE,
  },
  grade: "observed",
  redundantCells: 190,
  rows: 200,
  score: 1,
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

describe(FindingSentencesService, () => {
  let service: FindingSentencesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(FindingSentencesService, {
      providers: [
        PostgresqlNormalizationFactsService,
        PostgresqlNormalizationReferencesService,
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FindingSentencesService, {
      providers: [
        PostgresqlNormalizationFactsService,
        PostgresqlNormalizationReferencesService,
      ],
    });

    expect(instance).toBeInstanceOf(FindingSentencesService);
  });

  describe("dependencies", () => {
    it("says how often one column repeats", () => {
      expect(service.list([dependency("planet_id")])).toStrictEqual([
        ["`planet_id` follows from `finger_id`", "190 times"],
      ]);
      expect(
        service.list([dependency("planet_id", { redundantCells: 1 })]),
      ).toStrictEqual([["`planet_id` follows from `finger_id`", "once"]]);
    });

    it("gives each column of one determinant a row, the most repeated first", () => {
      expect(
        service.list([
          dependency("planet_sign", { redundantCells: 1 }),
          dependency("planet_name", { redundantCells: 1900 }),
          dependency("planet_id"),
        ]),
      ).toStrictEqual([
        ["`planet_name` follows from `finger_id`", "1,900 times"],
        ["`planet_id` follows from `finger_id`", "190 times"],
        ["`planet_sign` follows from `finger_id`", "once"],
      ]);
    });

    it("lists each source of a column, and the largest count as a maximum", () => {
      expect(
        service.list([
          dependency("planet_id"),
          dependency("planet_id", { redundantCells: 20 }, ["hand", "position"]),
        ]),
      ).toStrictEqual([
        [
          "`planet_id` follows from each of: `finger_id`; `hand` and `position`",
          "up to 190 times",
        ],
      ]);
    });

    it("says that two columns give each other", () => {
      expect(
        service.list([
          dependency("planet_id"),
          dependency("finger_id", {}, ["planet_id"]),
        ]),
      ).toStrictEqual([
        [
          "`finger_id` follows from `planet_id` (and the other way around)",
          "190 times",
        ],
      ]);
    });

    it("says which columns hold free text", () => {
      const list = (...columns: string[]): string[] =>
        service
          .list([dependency("planet_id", { freeText: columns }, columns)])
          .flatMap(([fact = ""]) => fact);

      expect(list("note")).toStrictEqual([
        "`planet_id` follows from `note` (`note` holds free text)",
      ]);
      expect(list("note", "remark")).toStrictEqual([
        "`planet_id` follows from `note` and `remark` (`note` and `remark` hold free text)",
      ]);
    });

    it("puts first what repeats most", () => {
      expect(
        service
          .list([
            copy,
            dependency("other", { redundantCells: 300 }, ["hand"]),
            dependency("planet_id"),
            dependency("planet_name"),
          ])
          .map(([fact]) => fact),
      ).toStrictEqual([
        "`other` follows from `hand`",
        "`planet_id` follows from `finger_id`",
        "`planet_name` follows from `finger_id`",
        "`price` follows from `product_id` through `price` of `sample.products`",
      ]);
    });

    it("gives the score of a near one, each in a row of its own", () => {
      expect(
        service.list([
          dependency("planet_id", { grade: "near", score: 0.97 }),
          dependency("planet_name", { grade: "near", score: 0.9 }),
        ]),
      ).toStrictEqual([
        [
          "`planet_id` mostly follows from `finger_id`",
          "190 times, with a score of 0.97",
        ],
        [
          "`planet_name` mostly follows from `finger_id`",
          "190 times, with a score of 0.90",
        ],
      ]);
    });

    it("estimates each count of a sample", () => {
      const { candidate } = dependency("planet_id");

      expect(
        service.list([
          dependency("planet_id", { grade: "sampled" }),
          dependency("planet_name", { grade: "sampled", redundantCells: 1 }),
        ]),
      ).toStrictEqual([
        ["`planet_id` follows from `finger_id`", "an estimated 190 times"],
        ["`planet_name` follows from `finger_id`", "an estimated 1 time"],
      ]);
      expect(service.list([{ candidate, grade: "sampled" }])).toStrictEqual([
        ["`planet_id` follows from `finger_id`", "not counted"],
      ]);
    });
  });

  describe("links", () => {
    it.each([
      [
        shortcut(["country_id"]),
        "`country_id` follows from `city_id` through `country_id` of `sample.cities`",
        "200 times",
      ],
      [
        shortcut(["city_id", "country_id"]),
        "`country_id` follows from `city_id` through `country_id` of `sample.cities`",
        "200 times",
      ],
      [
        { ...shortcut(["city_id"]), redundantCells: 0 },
        "`city_id` follows from `city_id` through `country_id` of `sample.cities`",
        "not counted",
      ],
      [
        { ...copy, grade: "sampled" as const, redundantCells: 1_200_000 },
        "`price` follows from `product_id` through `price` of `sample.products`",
        "an estimated 1,200,000 times",
      ],
    ])("describes a confirmed one: %#", (finding, fact, howMuch) => {
      expect(service.list([finding])).toStrictEqual([[fact, howMuch]]);
    });

    it("shares the count of one over its columns, a row for each", () => {
      const route =
        "follows from `city_id` through `country_id` of `sample.cities`";

      expect(
        service.list([shortcut(["country_id", "region_id"])]),
      ).toStrictEqual([
        [`\`country_id\` ${route}`, "100 times"],
        [`\`region_id\` ${route}`, "100 times"],
      ]);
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
        [
          "`country_id` may follow from `street_id` through `city_id` of `sample.streets` and `birth_country_id` of `sample.cities`",
          "not counted",
        ],
      ]);
    });

    it("gives the share of a near one, and no count", () => {
      const fact =
        "`price` mostly follows from `product_id` through `price` of `sample.products` (and may keep an earlier value on purpose)";

      expect(
        service.list([{ ...copy, grade: "near", score: 0.96 }]),
      ).toStrictEqual([[fact, "in 96% of the rows"]]);
      expect(
        service.list([
          { ...copy, grade: "near", sampledRows: 100, score: 0.96 },
        ]),
      ).toStrictEqual([[fact, "in 96% of the rows of a sample"]]);
      expect(
        service.list([{ candidate: copy.candidate, grade: "near" }]),
      ).toStrictEqual([[fact, "in 0% of the rows"]]);
    });

    it("only suspects what no rows confirm, by any of its sources", () => {
      const other = shortcut(["price"]);

      expect(
        service.list(
          [copy, other].map(({ candidate }) => ({
            candidate,
            grade: "suspected" as const,
          })),
        ),
      ).toStrictEqual([
        [
          "`price` may follow from any of: `city_id` through `country_id` of `sample.cities`; `product_id` through `price` of `sample.products`",
          "not counted",
        ],
      ]);
    });
  });

  describe("joins", () => {
    it.each([
      [
        [
          ["a", "b"],
          ["a", "c", "d"],
        ],
        "For each `a`, every `b` appears with every `c` and `d`",
      ],
      [[["a", "b"], ["c"]], "Every `a` and `b` appears with every `c`"],
      [
        [
          ["a", "b"],
          ["a", "c"],
          ["b", "c"],
        ],
        "Every row follows from which `a` and `b`, which `a` and `c`, which `b` and `c` appear together",
      ],
    ])("says how the parts %j give the whole", (components, fact) => {
      expect(
        service.list([
          {
            candidate: { components, kind: "join-dependency", table: TABLE },
            grade: "observed",
            redundantCells: 1200,
          },
        ]),
      ).toStrictEqual([[fact, "1,200 cells"]]);
    });
  });

  it.each<[PostgresNormalizationFinding, string]>([
    [
      {
        candidate: {
          column: "total",
          kind: "derived-column",
          maintained: true,
          table: TABLE,
        },
        grade: "declared",
      },
      "`total` is a maintained copy: Postgres or TypeORM keeps it in step",
    ],
    [
      {
        candidate: {
          column: "total",
          kind: "derived-column",
          maintained: false,
          table: TABLE,
        },
        grade: "suspected",
      },
      "`total` is derived from other columns, its comment says",
    ],
    [
      {
        candidate: { columns: ["tags"], kind: "repeated-group", table: TABLE },
        grade: "suspected",
      },
      "`tags` may hold several values in one cell",
    ],
    [
      {
        candidate: {
          columns: ["phone_1", "phone_2"],
          kind: "repeated-group",
          table: TABLE,
        },
        grade: "suspected",
      },
      "`phone_1` and `phone_2` may hold one list, spread over columns",
    ],
  ])("describes, without a count, %o", (finding, fact) => {
    expect(service.list([finding])).toStrictEqual([[fact, "not counted"]]);
  });

  it("quotes names holding a backtick, a line break, or a pipe", () => {
    expect(service.quote("plain")).toBe("`plain`");
    expect(service.quote("a`b")).toBe("``a`b``");
    expect(service.quote("`a``b")).toBe("``` `a``b ```");
    expect(service.quote("a\nb")).toBe("`a b`");
    expect(service.quote("a|b")).toBe(String.raw`${"`"}a\|b${"`"}`);
  });
});
