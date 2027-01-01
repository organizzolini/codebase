import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationCandidatesService } from "./postgresql-normalization-candidates.service";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationColumn,
  PostgresNormalizationForeignKey,
  PostgresNormalizationTable,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationCandidates } from "./postgresql-normalization-candidates.types";

const AUDIT_COLUMNS = [
  "created_at",
  "created_by",
  "deleted_at",
  "deleted_by",
  "updated_at",
  "updated_by",
];

const column = (
  name: string,
  overrides: Partial<PostgresNormalizationColumn> = {},
): PostgresNormalizationColumn => ({
  generated: false,
  name,
  nullable: false,
  type: "text",
  ...overrides,
});

/** A table whose columns are text unless given whole. */
const table = (
  name: string,
  columns: (PostgresNormalizationColumn | string)[],
  overrides: Partial<PostgresNormalizationTable> = {},
): PostgresNormalizationTable => ({
  columns: columns.map((entry) =>
    typeof entry === "string" ? column(entry) : entry,
  ),
  estimatedRows: 0,
  foreignKeys: [],
  name: `sample.${name}`,
  primaryKey: ["id"],
  uniqueKeys: [["id"]],
  ...overrides,
});

const keyTo = (
  name: string,
  from = `${name}_id`,
): PostgresNormalizationForeignKey => ({
  columns: [from],
  referencedColumns: ["id"],
  referencedTable: `sample.${name}`,
});

/** A table with one foreign key to each table named. */
const linked = (
  name: string,
  ...targets: string[]
): PostgresNormalizationTable =>
  table(name, ["id", ...targets.map((target) => `${target}_id`)], {
    foreignKeys: targets.map((target) => keyTo(target)),
  });

describe(PostgresqlNormalizationCandidatesService, () => {
  let service: PostgresqlNormalizationCandidatesService;

  const list = (
    ...tables: PostgresNormalizationTable[]
  ): PostgresNormalizationCandidates => service.list({ skipped: [], tables });

  const listKind = <Kind extends PostgresNormalizationCandidate["kind"]>(
    kind: Kind,
    ...tables: PostgresNormalizationTable[]
  ): Extract<PostgresNormalizationCandidate, { kind: Kind }>[] =>
    list(...tables).candidates.filter(
      (
        candidate,
      ): candidate is Extract<PostgresNormalizationCandidate, { kind: Kind }> =>
        candidate.kind === kind,
    );

  /** Each dependency as `determinant > dependents (form)`. */
  const listDependencies = (
    ...tables: PostgresNormalizationTable[]
  ): string[] =>
    listKind("dependency", ...tables).map(
      ({ breaks, dependents, determinant }) =>
        `${determinant.join("+")} > ${dependents.join("+")} (${breaks})`,
    );

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationCandidatesService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationCandidatesService,
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationCandidatesService);
  });

  it("lists nothing for a table of an id and one fact", () => {
    expect(list(table("words", ["id", "label"]))).toStrictEqual({
      candidates: [],
      skipped: [],
    });
  });

  it("lists the same whatever order the catalog is in", () => {
    const tables = [
      table("children", ["id", "code", "label", "parent_id", "root_id"], {
        foreignKeys: [keyTo("parent"), keyTo("root")],
        uniqueKeys: [["id"], ["code", "label"], ["label", "root_id"]],
      }),
      table("parent", ["id", "label", "root_id", "phone_1", "phone_2"], {
        foreignKeys: [keyTo("root")],
      }),
      table("root", ["id", "label"]),
      ...["parent", "root"].map((name) =>
        table(`${name}_closure`, ["id_ancestor", "id_descendant"], {
          foreignKeys: [
            keyTo(name, "id_ancestor"),
            keyTo(name, "id_descendant"),
          ],
          primaryKey: ["id_ancestor", "id_descendant"],
        }),
      ),
    ];
    const reversed = tables.toReversed().map((entry) => ({
      ...entry,
      columns: entry.columns.toReversed(),
      foreignKeys: entry.foreignKeys.toReversed(),
      uniqueKeys: entry.uniqueKeys.toReversed(),
    }));

    expect(list(...reversed)).toStrictEqual(list(...tables));
  });

  describe("repeated groups", () => {
    it("lists numbered columns together, and each array or JSON column alone", () => {
      expect(
        listKind(
          "repeated-group",
          table("people", [
            "id",
            "phone_1",
            "phone_2",
            "line1",
            "line2",
            "code_1",
            column("code_2", { type: "integer" }),
            column("names", { type: "text[]" }),
            column("options", { type: "jsonb" }),
            column("raw", { type: "json" }),
          ]),
        ).map(({ columns }) => columns),
      ).toStrictEqual([
        ["names"],
        ["options"],
        ["raw"],
        ["line1", "line2"],
        ["phone_1", "phone_2"],
      ]);
    });
  });

  describe("derived columns", () => {
    it("tells a generated column from one only described as derived", () => {
      const people = table("people", [
        "id",
        "first",
        column("described", { comment: "Derived from first" }),
        column("plain", { comment: "An underived value" }),
        column("total", { comment: "derived", generated: true }),
      ]);

      expect(listKind("derived-column", people)).toStrictEqual([
        {
          column: "described",
          kind: "derived-column",
          maintained: false,
          table: "sample.people",
        },
        {
          column: "total",
          kind: "derived-column",
          maintained: true,
          table: "sample.people",
        },
      ]);
      expect(listDependencies(people).join(" ")).not.toContain("total");
      expect(listDependencies(people)).toContain(
        "first > described+plain (3NF/BCNF)",
      );
    });

    it("lists a closure table once, as maintained, and nothing else of it", () => {
      const closure = table(
        "tags_closure",
        ["id_ancestor", "id_descendant", "level"],
        {
          foreignKeys: [
            keyTo("tags", "id_ancestor"),
            keyTo("tags", "id_descendant"),
          ],
          primaryKey: ["id_ancestor", "id_descendant"],
          uniqueKeys: [["id_ancestor", "id_descendant"]],
        },
      );

      expect(list(closure, table("tags", ["id"]))).toStrictEqual({
        candidates: [
          {
            column: "id_ancestor",
            kind: "derived-column",
            maintained: true,
            table: "sample.tags_closure",
          },
        ],
        skipped: [],
      });
    });

    it.each([
      ["another name", { name: "sample.tag_pairs" }],
      ["a key of other columns", { primaryKey: ["level"] }],
      ["no primary key", { primaryKey: undefined }],
      ["one foreign key", { foreignKeys: [keyTo("tags", "id_ancestor")] }],
    ])("does not take a table with %s for a closure table", (_, overrides) => {
      const { primaryKey, ...rest } = {
        ...table("tags_closure", ["id_ancestor", "id_descendant", "level"], {
          foreignKeys: [
            keyTo("tags", "id_ancestor"),
            keyTo("tags", "id_descendant"),
          ],
          primaryKey: ["id_ancestor", "id_descendant"],
          uniqueKeys: [["id_ancestor", "id_descendant"]],
        }),
        ...overrides,
      };

      expect(
        listKind("derived-column", {
          ...rest,
          ...(primaryKey === undefined ? {} : { primaryKey }),
        }),
      ).toStrictEqual([]);
    });
  });

  describe("dependencies", () => {
    it("breaks 2NF when part of a key may determine a column of no key", () => {
      expect(
        listDependencies(
          table("enrollments", ["student", "course", "grade"], {
            primaryKey: ["student", "course"],
            uniqueKeys: [["student", "course"]],
          }),
        ),
      ).toStrictEqual([
        "course > grade (2NF)",
        "course > student (3NF/BCNF)",
        "grade > course+student (3NF/BCNF)",
        "student > grade (2NF)",
        "student > course (3NF/BCNF)",
        "course+grade > student (3NF/BCNF)",
        "grade+student > course (3NF/BCNF)",
      ]);
    });

    it("counts a unique constraint beside a generated id as a key", () => {
      const dependencies = listDependencies(
        table("enrollments", ["id", "student", "course", "grade"], {
          uniqueKeys: [["id"], ["student", "course"]],
        }),
      );

      expect(dependencies).toContain("course > grade (2NF)");
      expect(dependencies).toContain("student > grade (2NF)");
    });

    it("lists every proper part of a key once, without one holding a whole key", () => {
      const determinants = listKind(
        "dependency",
        table("slots", ["a", "b", "c", "d", "note"], {
          primaryKey: ["a", "b", "c", "d"],
          uniqueKeys: [
            ["a", "b", "c", "d"],
            ["a", "b"],
          ],
        }),
      )
        .filter(({ breaks }) => breaks === "2NF")
        .map(({ determinant }) => determinant.join("+"));

      expect(determinants).toStrictEqual([
        "a",
        "b",
        "c",
        "d",
        "a+c",
        "a+d",
        "b+c",
        "b+d",
        "c+d",
        "a+c+d",
        "b+c+d",
      ]);
    });

    it.each([
      [6, 63, 0],
      [7, 28, 1],
    ])(
      "gives the parts of a key of %i columns as %i determinants, with %i skips",
      (size, parts, skips) => {
        const key = ["a", "b", "c", "d", "e", "f", "g"].slice(0, size);
        // Enough other columns to leave out pairs across the whole table.
        const notes = Array.from(
          { length: 20 },
          (_, index) => `note${"x".repeat(index + 1)}`,
        );
        const { candidates, skipped } = list(
          table("wide", [...notes, ...key, "deleted_at"], {
            uniqueKeys: [[...key, "deleted_at"]],
          }),
        );

        expect(
          candidates.filter(
            (candidate) =>
              candidate.kind === "dependency" && candidate.breaks === "2NF",
          ),
        ).toHaveLength(parts);
        expect(
          skipped.filter(({ reason }) => reason.startsWith("parts of a key")),
        ).toStrictEqual(
          Array.from({ length: skips }, () => ({
            columns: key,
            reason:
              "parts of a key of 3 or more columns, since the key has more than 6 columns",
            table: "sample.wide",
          })),
        );
      },
    );

    it("never lets a timestamp, float, JSON, generated, or unique column determine", () => {
      const determinants = listKind(
        "dependency",
        table(
          "readings",
          [
            "id",
            "code",
            "station",
            column("seen", { type: "timestamp(3) with time zone" }),
            column("day", { type: "date" }),
            column("heat", { type: "double precision" }),
            column("light", { type: "real" }),
            column("raw", { type: "json" }),
            column("options", { type: "jsonb" }),
            column("total", { generated: true }),
          ],
          { uniqueKeys: [["id"], ["code"], ["station", "seen"]] },
        ),
      );

      expect(
        determinants.map(({ breaks, dependents, determinant }) => ({
          breaks,
          dependents,
          determinant,
        })),
      ).toStrictEqual([
        {
          breaks: "3NF/BCNF",
          dependents: ["heat", "light", "options", "raw", "seen", "station"],
          determinant: ["day"],
        },
        {
          breaks: "2NF",
          dependents: ["day", "heat", "light", "options", "raw"],
          determinant: ["station"],
        },
        {
          breaks: "3NF/BCNF",
          dependents: ["seen"],
          determinant: ["station"],
        },
        {
          breaks: "3NF/BCNF",
          dependents: ["heat", "light", "options", "raw", "seen"],
          determinant: ["day", "station"],
        },
      ]);
    });

    it("leaves audit columns out of everything", () => {
      const users = keyTo("users", "created_by");
      const audited = [
        ...AUDIT_COLUMNS.map((name) => column(name, { comment: "derived" })),
        "id",
        "code",
        "label",
      ];
      const listed = list(
        table("children", [...audited, "parent_id"], {
          foreignKeys: [keyTo("parents", "parent_id"), users],
          uniqueKeys: [["id"], ["code", "deleted_at"]],
        }),
        table("parents", audited, { foreignKeys: [users] }),
        table("users", ["id"]),
      );

      expect(listed.candidates).not.toStrictEqual([]);
      expect(JSON.stringify(listed)).not.toMatch(
        new RegExp(AUDIT_COLUMNS.join("|"), "u"),
      );
    });

    it("pairs 20 candidate columns, and skips the pairs of 21 by name", () => {
      const names = Array.from(
        { length: 21 },
        (_, index) => `column_${"x".repeat(index + 1)}`,
      );
      const paired = list(table("wide", ["id", ...names.slice(1)]));
      const more = list(table("wide", ["id", ...names]));

      const pairs = ({ candidates }: PostgresNormalizationCandidates): number =>
        candidates.filter(
          (candidate) =>
            candidate.kind === "dependency" &&
            candidate.determinant.length === 2,
        ).length;

      expect(pairs(paired)).toBe(190);
      expect(paired.skipped).toStrictEqual([]);
      expect(pairs(more)).toBe(0);
      expect(more.skipped).toStrictEqual([
        {
          columns: names,
          reason:
            "pairs of determining columns, since more than 20 columns may determine others",
          table: "sample.wide",
        },
      ]);
    });
  });

  describe("shortcut foreign keys", () => {
    it.each([
      [2, ["a", "b"]],
      [3, ["a", "b", "c"]],
    ])("lists a direct key beside a route of %i steps", (_, names) => {
      const [first, ...others] = names;
      const chain = others.map((name, index) =>
        linked(name, others[index + 1] ?? "target"),
      );
      const start = linked(String(first), "target", String(others[0]));

      expect(
        listKind("shortcut-foreign-key", start, ...chain, linked("target")),
      ).toStrictEqual([
        {
          columns: ["target_id"],
          kind: "shortcut-foreign-key",
          path: [...others, "target"].map((name) => keyTo(name)),
          shortcut: keyTo("target"),
          table: "sample.a",
        },
      ]);
    });

    it("lists no route of 4 steps", () => {
      expect(
        listKind(
          "shortcut-foreign-key",
          linked("a", "target", "b"),
          linked("b", "c"),
          linked("c", "d"),
          linked("d", "target"),
          linked("target"),
        ),
      ).toStrictEqual([]);
    });

    it("does not take two direct keys for a shortcut", () => {
      expect(
        listKind(
          "shortcut-foreign-key",
          table("matches", ["id", "home_id", "away_id"], {
            foreignKeys: [keyTo("teams", "home_id"), keyTo("teams", "away_id")],
          }),
          table("teams", ["id"]),
        ),
      ).toStrictEqual([]);
    });

    it("drops a route through a table that was not read", () => {
      expect(
        list(linked("a", "target", "hidden"), linked("target")).candidates.map(
          ({ kind }) => kind,
        ),
      ).not.toContain("shortcut-foreign-key");
    });

    it("ends at a table that references itself, and at two that reference each other", () => {
      expect(
        listKind(
          "shortcut-foreign-key",
          linked("nodes", "nodes", "left"),
          linked("left", "right"),
          linked("right", "left"),
        ),
      ).toStrictEqual([]);
    });

    it("follows a route back to the table it starts at", () => {
      expect(
        listKind(
          "shortcut-foreign-key",
          linked("people", "people", "teams"),
          linked("teams", "people"),
        ).map(({ path, table: name }) => [name, path]),
      ).toStrictEqual([["sample.people", [keyTo("teams"), keyTo("people")]]]);
    });
  });

  describe("copied parent columns", () => {
    it("lists a column of the same name and type, but no key or id", () => {
      const key = {
        columns: ["parent_code"],
        referencedColumns: ["parent_code"],
        referencedTable: "sample.parents",
      };

      expect(
        listKind(
          "copied-parent-column",
          table(
            "children",
            [
              "id",
              "name",
              "parent_code",
              "size",
              column("total", { generated: true }),
            ],
            { foreignKeys: [key] },
          ),
          table("parents", [
            "id",
            "name",
            "other",
            "parent_code",
            column("size", { type: "integer" }),
            "total",
          ]),
        ),
      ).toStrictEqual([
        {
          column: "name",
          foreignKey: key,
          kind: "copied-parent-column",
          table: "sample.children",
        },
      ]);
    });

    it("does not compare a table with itself", () => {
      expect(
        listKind(
          "copied-parent-column",
          table("nodes", ["id", "name", "parent_id"], {
            foreignKeys: [keyTo("nodes", "parent_id")],
          }),
        ),
      ).toStrictEqual([]);
    });
  });

  describe("stored totals", () => {
    const count = (
      name: string,
      type = "integer",
    ): PostgresNormalizationColumn => column(name, { type });

    it.each([
      ["comment_count", "comments"],
      ["comments_count", "comments"],
      ["category_count", "categories"],
      ["comment_count", "post_comments"],
    ])("lists %s beside the child table %s", (name, child) => {
      expect(
        listKind(
          "stored-total",
          table("posts", ["id", count(name)]),
          table(child, ["id", "post_id"], {
            foreignKeys: [keyTo("posts", "post_id")],
          }),
        ),
      ).toStrictEqual([
        {
          childKey: keyTo("posts", "post_id"),
          childTable: `sample.${child}`,
          column: name,
          kind: "stored-total",
          table: "sample.posts",
        },
      ]);
    });

    it("lists no count of another name, type, or table, and no generated one", () => {
      expect(
        listKind(
          "stored-total",
          table("posts", [
            "id",
            count("view_count"),
            count("like_count"),
            count("comments"),
            count("comment_count", "text"),
            column("reply_count", { generated: true, type: "integer" }),
          ]),
          table("likes", ["id"]),
          ...["comments", "replies"].map((name) =>
            table(name, ["id", "post_id"], {
              foreignKeys: [keyTo("posts", "post_id")],
            }),
          ),
        ),
      ).toStrictEqual([]);
    });
  });

  describe("independent lists", () => {
    const skills = (
      columns: string[],
      uniqueKeys: string[][],
    ): PostgresNormalizationTable => table("skills", columns, { uniqueKeys });

    it("lists each split of a table whose key is all its columns", () => {
      expect(
        listKind(
          "independent-lists",
          skills(
            ["person", "language", "sport"],
            [["person", "language", "sport"]],
          ),
        ),
      ).toStrictEqual(
        [
          ["language", "person", "sport"],
          ["person", "language", "sport"],
          ["sport", "language", "person"],
        ].map(([determinant, left, right]) => ({
          determinant: [determinant],
          kind: "independent-lists",
          lists: [[left], [right]],
          table: "sample.skills",
        })),
      );
    });

    it("splits four columns around one and around two", () => {
      const listed = listKind(
        "independent-lists",
        skills(["a", "b", "c", "d"], [["a", "b", "c", "d"]]),
      );

      expect(listed).toHaveLength(18);
      expect(
        listed
          .filter(({ determinant }) => determinant.join("") === "a")
          .map(({ lists }) => lists),
      ).toStrictEqual([
        [["b"], ["c", "d"]],
        [["b", "c"], ["d"]],
        [["b", "d"], ["c"]],
      ]);
    });

    it.each([
      [
        "a shorter key",
        ["a", "b", "c"],
        [
          ["a", "b", "c"],
          ["a", "b"],
        ],
      ],
      ["no key", ["a", "b", "c"], []],
      ["a column outside the key", ["a", "b", "c", "note"], [["a", "b", "c"]]],
    ])("lists none for %s", (_, columns, uniqueKeys) => {
      expect(
        listKind("independent-lists", skills(columns, uniqueKeys)),
      ).toStrictEqual([]);
    });

    it("skips a key of more than 6 columns, by name", () => {
      const columns = ["a", "b", "c", "d", "e", "f", "g"];
      const listed = list(skills(columns, [columns]));

      expect(listed.candidates.map(({ kind }) => kind)).not.toContain(
        "independent-lists",
      );
      expect(listed.skipped).toContainEqual({
        columns,
        reason: "independent lists, since the key has more than 6 columns",
        table: "sample.skills",
      });
    });
  });
});
