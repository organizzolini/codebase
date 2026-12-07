import { describe, expect, it, vi } from "vitest";

import { foreignKeysOf, linkTables } from "./postgresql-merge.utilities";

import type { PostgresMergeTable } from "./postgresql-merge.types";

/** A table with a one-column primary key `id`. */
function tableOf(table: string): PostgresMergeTable {
  return {
    columns: { all: ["id"], key: ["id"], nullable: [], primary: ["id"] },
    links: [],
    map: undefined,
    name: `"${table}"`,
    table,
  };
}

const PARENT_KEY = {
  child: "s.child",
  child_column: "parent_id",
  name: "child_parent_id_fkey",
  nullable: false,
  parent: "s.parent",
  parent_column: "id",
  width: 1,
};

describe("postgresql merge utilities", () => {
  it("names the parents outside the selection", async () => {
    expect.hasAssertions();

    const query = vi.fn().mockResolvedValue([PARENT_KEY]);

    await expect(
      foreignKeysOf(query, [tableOf("s.child")]),
    ).resolves.toStrictEqual({
      keys: [PARENT_KEY],
      outside: ["s.parent"],
    });
  });

  it("links a child to the id map of its parent, and defers only a self-reference", async () => {
    expect.hasAssertions();

    const query = vi.fn().mockResolvedValue([]);
    const keys = [
      PARENT_KEY,
      {
        ...PARENT_KEY,
        child_column: "up_id",
        nullable: true,
        parent: "s.child",
      },
    ];

    const tables = await linkTables(
      { source: query, target: query },
      { keys, parents: [], tables: [tableOf("s.parent"), tableOf("s.child")] },
    );

    expect(tables.map(({ map }) => map)).toStrictEqual([
      "pg_temp.merge_map_0",
      "pg_temp.merge_map_1",
    ]);
    expect(tables[1]?.links).toStrictEqual([
      {
        column: "parent_id",
        deferred: false,
        map: "pg_temp.merge_map_0",
        parent: "s.parent",
      },
      {
        column: "up_id",
        deferred: true,
        map: "pg_temp.merge_map_1",
        parent: "s.child",
      },
    ]);
  });

  it("looks up a parent outside the selection, and leaves a key to another column untranslated", async () => {
    expect.hasAssertions();

    const query = vi.fn().mockResolvedValue([{ row: '[{"id":"1"}]' }]);
    const keys = [
      PARENT_KEY,
      { ...PARENT_KEY, child_column: "code", parent_column: "code" },
    ];

    const tables = await linkTables(
      { source: query, target: query },
      { keys, parents: [tableOf("s.parent")], tables: [tableOf("s.child")] },
    );

    expect(tables[0]?.links.map(({ column }) => column)).toStrictEqual([
      "parent_id",
    ]);
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO pg_temp.merge_map_0"),
      ['[{"id":"1"}]'],
    );
  });
});
