import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlMergeSqlService } from "../postgresql-merge-sql/postgresql-merge-sql.service";

import { PostgresqlMergeLinksService } from "./postgresql-merge-links.service";

import type { PostgresMergeTable } from "../../postgresql-merge.types";

/** A table with a one-column primary key `id`. */
function tableOf(table: string): PostgresMergeTable {
  return {
    columns: { all: ["id"], matchKey: ["id"], nullable: [], primary: ["id"] },
    links: [],
    map: undefined,
    name: `"${table}"`,
    table,
  };
}

const PARENT_KEY = {
  checked: false,
  child: "s.child",
  child_column: "parent_id",
  name: "child_parent_id_fkey",
  nullable: false,
  parent: "s.parent",
  parent_column: "id",
  width: 1,
};

describe(PostgresqlMergeLinksService, () => {
  let service: PostgresqlMergeLinksService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlMergeLinksService,
      {
        providers: [PostgresqlMergeSqlService],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlMergeLinksService, {
      providers: [PostgresqlMergeSqlService],
    });

    expect(instance).toBeInstanceOf(PostgresqlMergeLinksService);
  });

  it("names the parents outside the selection", async () => {
    expect.hasAssertions();

    const query = vi.fn().mockResolvedValue([PARENT_KEY]);

    await expect(
      service.foreignKeysOf(query, [tableOf("s.child")]),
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

    const tables = await service.linkTables(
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

    const tables = await service.linkTables(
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

  it("looks up an outside parent for only the rows the child's limit copies", async () => {
    expect.hasAssertions();

    const query = vi.fn().mockResolvedValue([]);
    const child = { ...tableOf("s.child"), limit: "month = 1" };

    await service.linkTables(
      { source: query, target: query },
      { keys: [PARENT_KEY], parents: [tableOf("s.parent")], tables: [child] },
    );

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining(
        'IN (SELECT DISTINCT c.parent_id FROM (SELECT * FROM "s.child" WHERE month = 1) AS c ',
      ),
    );
  });

  it("defers the nullable key that closes a cycle between two selected tables, and gives both an id map", async () => {
    expect.hasAssertions();

    const query = vi.fn().mockResolvedValue([]);
    const keys = [
      PARENT_KEY,
      {
        ...PARENT_KEY,
        child: "s.parent",
        child_column: "child_id",
        nullable: true,
        parent: "s.child",
      },
    ];

    const tables = await service.linkTables(
      { source: query, target: query },
      { keys, parents: [], tables: [tableOf("s.parent"), tableOf("s.child")] },
    );

    expect(tables.map(({ map }) => map)).toStrictEqual([
      "pg_temp.merge_map_0",
      "pg_temp.merge_map_1",
    ]);
    expect(
      tables.flatMap(({ links }) => links.map(({ deferred }) => deferred)),
    ).toStrictEqual([true, false]);
  });

  it("keeps a cycle's required key and the order it asks for", async () => {
    expect.hasAssertions();

    const query = vi.fn().mockResolvedValue([]);
    const keys = [
      PARENT_KEY,
      { ...PARENT_KEY, child: "s.parent", parent: "s.child" },
    ];

    const tables = await service.linkTables(
      { source: query, target: query },
      { keys, parents: [], tables: [tableOf("s.parent"), tableOf("s.child")] },
    );

    expect(
      tables.flatMap(({ links }) => links.map(({ deferred }) => deferred)),
    ).toStrictEqual([false, false]);
  });

  it.each([
    { checked: false, deferred: true },
    { checked: true, deferred: false },
  ])(
    "defers a self-reference unless a check reads it: $checked",
    async ({ checked, deferred }) => {
      expect.hasAssertions();

      const query = vi.fn().mockResolvedValue([]);
      const keys = [
        { ...PARENT_KEY, checked, nullable: true, parent: "s.child" },
      ];

      const [table] = await service.linkTables(
        { source: query, target: query },
        { keys, parents: [], tables: [tableOf("s.child")] },
      );

      expect(table?.links.map((link) => link.deferred)).toStrictEqual([
        deferred,
      ]);
    },
  );

  it("drops a parent-child pair only when every key between them is deferred", () => {
    expect.hasAssertions();

    const link = { column: "c", deferred: true, map: "m", parent: "s.parent" };
    const tables = [{ ...tableOf("s.child"), links: [link] }];
    const pair = { child: "s.child", parent: "s.parent" };

    expect(service.withoutDeferred([pair], tables)).toStrictEqual([]);
    expect(service.withoutDeferred([pair, pair], tables)).toStrictEqual([
      pair,
      pair,
    ]);
  });

  it("puts a parent before its child whatever order they are named in", () => {
    expect(
      service.orderParentsFirst(
        ["s.parts", "s.widgets"],
        [{ child: "s.parts", parent: "s.widgets" }],
      ),
    ).toStrictEqual(["s.widgets", "s.parts"]);
  });

  it("keeps the given order of tables no key relates", () => {
    expect(service.orderParentsFirst(["s.b", "s.a", "s.c"], [])).toStrictEqual([
      "s.b",
      "s.a",
      "s.c",
    ]);
  });

  it("orders a chain of parents", () => {
    expect(
      service.orderParentsFirst(
        ["s.c", "s.b", "s.a"],
        [
          { child: "s.c", parent: "s.b" },
          { child: "s.b", parent: "s.a" },
        ],
      ),
    ).toStrictEqual(["s.a", "s.b", "s.c"]);
  });

  it("keeps tables in a cycle, in their given order, rather than looping", () => {
    expect(
      service.orderParentsFirst(
        ["s.a", "s.b"],
        [
          { child: "s.a", parent: "s.b" },
          { child: "s.b", parent: "s.a" },
        ],
      ),
    ).toStrictEqual(["s.a", "s.b"]);
  });

  it("ignores a parent outside the selected tables", () => {
    expect(
      service.orderParentsFirst(
        ["s.parts"],
        [{ child: "s.parts", parent: "s.other" }],
      ),
    ).toStrictEqual(["s.parts"]);
  });
});
