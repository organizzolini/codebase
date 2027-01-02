import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";

import { PostgresqlNormalizationFactsService } from "./postgresql-normalization-facts.service";

import type {
  PostgresNormalizationFinding,
  PostgresNormalizationForeignKey,
} from "../../../../postgresql-normalization.types";

const TABLE = "sample.tokens";

const key = (
  column: string,
  referencedTable: string,
): PostgresNormalizationForeignKey => ({
  columns: [column],
  referencedColumns: ["id"],
  referencedTable,
});

const dependency = (
  determinant: string[],
  dependent: string,
  overrides: Partial<PostgresNormalizationFinding> = {},
): PostgresNormalizationFinding => ({
  candidate: {
    breaks: "3NF/BCNF",
    dependents: [dependent],
    determinant,
    kind: "dependency",
    table: TABLE,
  },
  grade: "observed",
  redundantCells: 10,
  ...overrides,
});

const shortcut = (
  column: string,
  target: string,
  path: PostgresNormalizationForeignKey[],
  redundantCells = 20,
): PostgresNormalizationFinding => ({
  candidate: {
    columns: [column],
    kind: "shortcut-foreign-key",
    path,
    shortcut: key(column, target),
    table: TABLE,
  },
  grade: "observed",
  redundantCells,
});

const copy = (
  column: string,
  foreignKey: PostgresNormalizationForeignKey,
): PostgresNormalizationFinding => ({
  candidate: { column, foreignKey, kind: "copied-parent-column", table: TABLE },
  grade: "observed",
  redundantCells: 20,
});

const BY_LINE = key("line_id", "sample.lines");
const BY_TEXT = key("text_id", "sample.texts");
const AUTHOR = key("author_id", "sample.authors");

describe(PostgresqlNormalizationFactsService, () => {
  let service: PostgresqlNormalizationFactsService;

  /** Each fact as its columns with their counts, then its sources. */
  const summarize = (
    findings: PostgresNormalizationFinding[],
  ): (readonly [string, string[]])[] =>
    service
      .merge(findings)
      .facts.map(
        ({ columns, sources }) =>
          [
            columns
              .map(({ name, redundantCells }) => `${name} ${redundantCells}`)
              .join(", "),
            sources.map(
              ({ determinant, isMutual, route }) =>
                `${[determinant.join("+"), ...route.map(({ columns: names, table }) => `${table}.${names.join("+")}`)].join(" > ")}${isMutual ? " both ways" : ""}`,
            ),
          ] as const,
      );

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationFactsService,
      { providers: [PostgresqlNormalizationReferencesService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationFactsService,
      { providers: [PostgresqlNormalizationReferencesService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationFactsService);
  });

  it("says once what a dependency, a shortcut, and a copy state of one foreign key", () => {
    const findings = [
      dependency(["text_id"], "author_id"),
      shortcut("author_id", "sample.authors", [BY_TEXT, AUTHOR]),
      copy("author_id", BY_TEXT),
    ];

    expect(summarize(findings)).toStrictEqual([
      ["author_id 20", ["text_id > sample.texts.author_id"]],
    ]);
    expect(service.countRepeated(findings)).toBe(20);
  });

  it("keeps every other way to a column as a source of the same fact, the largest first", () => {
    expect(
      summarize([
        dependency(["editor"], "author_id"),
        shortcut("author_id", "sample.authors", [BY_TEXT, AUTHOR]),
        shortcut("author_id", "sample.authors", [BY_LINE, BY_TEXT, AUTHOR], 30),
      ]),
    ).toStrictEqual([
      [
        "author_id 30",
        [
          "line_id > sample.lines.text_id > sample.texts.author_id",
          "text_id > sample.texts.author_id",
          "editor",
        ],
      ],
    ]);
  });

  it("joins columns of the same sources, and puts the largest fact first", () => {
    expect(
      summarize([
        dependency(["a"], "small", { redundantCells: 1 }),
        dependency(["b"], "left"),
        dependency(["b"], "right", { redundantCells: 9 }),
        dependency(["a"], "other"),
        dependency(["b"], "other"),
      ]),
    ).toStrictEqual([
      ["left 10, right 9", ["b"]],
      ["other 10", ["a", "b"]],
      ["small 1", ["a"]],
    ]);
  });

  it("says once that two columns give each other, of the one that repeats most", () => {
    const findings = [
      dependency(["finger"], "planet", { redundantCells: 8 }),
      dependency(["planet"], "finger"),
    ];

    expect(summarize(findings)).toStrictEqual([
      ["finger 10", ["planet both ways"]],
    ]);
    expect(service.countRepeated(findings)).toBe(10);
  });

  it.each<[string, Partial<PostgresNormalizationFinding>, string]>([
    ["near", { grade: "near", score: 0.96 }, "a 10"],
    ["doubted", { doubts: { blank: true, prose: [] } }, "a 10"],
  ])(
    "keeps both of two such columns when one is %s",
    (_, overrides, expected) => {
      expect(
        summarize([
          dependency(["a"], "b", { redundantCells: 20 }),
          dependency(["b"], "a", overrides),
        ]),
      ).toStrictEqual([
        ["b 20", ["a"]],
        [expected, ["b"]],
      ]);
    },
  );

  it("keeps the larger count of a foreign key beside a route that few rows take", () => {
    const findings = [
      dependency(["text_id"], "author_id", { redundantCells: 950 }),
      copy("author_id", BY_TEXT),
    ];

    expect(summarize(findings)).toStrictEqual([
      ["author_id 950", ["text_id", "text_id > sample.texts.author_id"]],
    ]);
    expect(service.countRepeated(findings)).toBe(950);
  });

  it("keeps sources that nearly give a column from those that do", () => {
    expect(
      summarize([
        dependency(["a"], "x"),
        dependency(["c"], "x", { grade: "near", score: 0.96 }),
      ]),
    ).toStrictEqual([
      ["x 10", ["a"]],
      ["x 10", ["c"]],
    ]);
  });

  it("keeps the side of two such columns that a foreign key gives", () => {
    const route = copy("latin_name", key("rank_id", "sample.ranks"));
    const opposite = dependency(["latin_name"], "rank_id", {
      redundantCells: 90,
    });

    expect(summarize([route, opposite])).toStrictEqual([
      ["latin_name 20", ["rank_id > sample.ranks.latin_name both ways"]],
    ]);
  });

  it("keeps both of two columns that foreign keys give from each other", () => {
    expect(
      summarize([copy("line_id", BY_TEXT), copy("text_id", BY_LINE)]),
    ).toStrictEqual([
      ["line_id 20", ["text_id > sample.texts.line_id"]],
      ["text_id 20", ["line_id > sample.lines.text_id"]],
    ]);
  });

  it("keeps the other sources of a column that gives its source too", () => {
    expect(
      summarize([
        dependency(["a"], "b", { redundantCells: 9 }),
        dependency(["b"], "a", { redundantCells: 5 }),
        dependency(["c", "d"], "a", { redundantCells: 3 }),
      ]),
    ).toStrictEqual([
      ["b 9", ["a both ways"]],
      ["a 3", ["c+d"]],
    ]);
  });

  it("keeps a near dependency beside a near copy, and near ones of other scores apart", () => {
    expect(
      summarize([
        dependency(["text_id"], "author_id", { grade: "near", score: 0.96 }),
        { ...copy("author_id", BY_TEXT), grade: "near", score: 0.8 },
        dependency(["a"], "x", { grade: "near", score: 0.97 }),
        dependency(["a"], "y", { grade: "near", score: 0.99 }),
      ]),
    ).toStrictEqual([
      ["author_id 10", ["text_id > sample.texts.author_id", "text_id"]],
      ["x 10", ["a"]],
      ["y 10", ["a"]],
    ]);
  });

  it("names a shortcut that repeats none of its columns, and counts nothing untested", () => {
    const { candidate } = shortcut("text_id", "sample.authors", [
      BY_TEXT,
      AUTHOR,
    ]);

    expect(summarize([{ candidate, grade: "suspected" }])).toStrictEqual([
      ["text_id undefined", ["text_id > sample.texts.author_id"]],
    ]);
  });

  it("counts a column once over facts and other findings", () => {
    const lists: PostgresNormalizationFinding = {
      candidate: {
        determinant: ["a"],
        kind: "independent-lists",
        lists: [["b"], ["c"]],
        table: TABLE,
      },
      grade: "observed",
      redundantCells: 30,
    };
    const findings = [dependency(["a"], "b"), lists];

    expect(service.merge(findings).others).toStrictEqual([lists]);
    expect(service.countRepeated(findings)).toBe(30);
  });
});
