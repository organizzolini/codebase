import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlMergeSqlService } from "../postgresql-merge-sql/postgresql-merge-sql.service";

import { PostgresqlMergeReferencesService } from "./postgresql-merge-references.service";

import type { PostgresMergeTable } from "../../postgresql-merge.types";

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

describe(PostgresqlMergeReferencesService, () => {
  let service: PostgresqlMergeReferencesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlMergeReferencesService,
      { providers: [PostgresqlMergeSqlService] },
    ));
  });

  it("resolves with its dependencies", () => {
    expect(service).toBeInstanceOf(PostgresqlMergeReferencesService);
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

  it("drops a reference only when every key between the pair is deferred", () => {
    expect.hasAssertions();

    const link = { column: "c", deferred: true, map: "m", parent: "s.parent" };
    const tables = [{ ...tableOf("s.child"), links: [link] }];
    const reference = { child: "s.child", parent: "s.parent" };

    expect(service.withoutDeferred([reference], tables)).toStrictEqual([]);
    expect(
      service.withoutDeferred([reference, reference], tables),
    ).toStrictEqual([reference, reference]);
  });
});
