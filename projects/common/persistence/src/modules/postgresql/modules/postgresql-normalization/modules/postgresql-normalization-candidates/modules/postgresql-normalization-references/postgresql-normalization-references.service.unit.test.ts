import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "./postgresql-normalization-references.service";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationColumn,
  PostgresNormalizationForeignKey,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";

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

describe(PostgresqlNormalizationReferencesService, () => {
  let service: PostgresqlNormalizationReferencesService;

  const listKind = <Kind extends PostgresNormalizationCandidate["kind"]>(
    kind: Kind,
    ...tables: PostgresNormalizationTable[]
  ): Extract<PostgresNormalizationCandidate, { kind: Kind }>[] =>
    tables
      .flatMap((entry) => service.list(entry, tables))
      .filter(
        (
          candidate,
        ): candidate is Extract<
          PostgresNormalizationCandidate,
          { kind: Kind }
        > => candidate.kind === kind,
      );

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationReferencesService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationReferencesService,
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationReferencesService);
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

    it("drops a composite key only when all its columns travel unchanged", () => {
      const key = (
        columns: string[],
        name: string,
        referencedColumns = columns,
      ): PostgresNormalizationForeignKey => ({
        columns,
        referencedColumns,
        referencedTable: `sample.${name}`,
      });
      const toTenant = key(["tenant"], "tenants", ["id"]);
      const toOwner = key(["tenant", "owner"], "owners");
      const lines = table("lines", ["tenant", "number", "owner"], {
        foreignKeys: [key(["tenant", "number"], "orders"), toTenant, toOwner],
      });
      const orders = table("orders", ["tenant", "number", "owner"], {
        foreignKeys: [toTenant, toOwner],
      });

      // The tenant of a line is its order's already, yet the owner may differ.
      expect(
        listKind(
          "shortcut-foreign-key",
          lines,
          orders,
          table("tenants", ["id"]),
          table("owners", ["tenant", "owner"]),
        ).map(({ columns, table: name }) => [name, columns]),
      ).toStrictEqual([["sample.lines", ["tenant", "owner"]]]);
    });

    it("keeps a column that arrives at another column of the target", () => {
      const [first, second] = ["code", "other"].map((referenced) => ({
        columns: ["code"],
        referencedColumns: [referenced],
        referencedTable: "sample.targets",
      }));

      expect(
        listKind(
          "shortcut-foreign-key",
          table("starts", ["code"], {
            foreignKeys: [
              ...(first ? [first] : []),
              {
                columns: ["code"],
                referencedColumns: ["code"],
                referencedTable: "sample.middles",
              },
            ],
          }),
          table("middles", ["code"], { foreignKeys: second ? [second] : [] }),
          table("targets", ["code", "other"]),
        ),
      ).toHaveLength(1);
    });

    it("drops a route through a table that was not read", () => {
      expect(
        listKind(
          "shortcut-foreign-key",
          linked("a", "target", "hidden"),
          linked("target"),
        ),
      ).toStrictEqual([]);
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

    it("takes no place of a row, such as its rank, for a copy", () => {
      expect(
        listKind(
          "copied-parent-column",
          table("sins", ["id", "name", "position", "rank", "virtue_id"], {
            foreignKeys: [keyTo("virtues", "virtue_id")],
          }),
          table("virtues", ["id", "name", "position", "rank"]),
        ).map(({ column: name }) => name),
      ).toStrictEqual(["name"]);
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
});
