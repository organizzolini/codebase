import { DataSource } from "typeorm";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresMergeError } from "./postgresql-merge.constants";
import { PostgresqlMergeService } from "./postgresql-merge.service";

import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";

const CONNECTION: PostgresUriConnection = {
  database: "fixture_development",
  host: "127.0.0.1",
  password: "hunter2-secret",
  port: 1,
  username: "fixture_username",
};

/** Merges one table between two connections that no database answers. */
async function mergeUnreachable(): Promise<unknown> {
  const { instance } = await buildTestingModule(PostgresqlMergeService, {
    providers: [PostgresqlCredentialsService, PostgresqlTablesService],
  });
  return instance.merge({
    dryRun: false,
    source: CONNECTION,
    tables: ["fixture.widgets"],
    target: CONNECTION,
  });
}

describe(PostgresqlMergeService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlMergeService, {
      providers: [PostgresqlCredentialsService, PostgresqlTablesService],
    });

    expect(instance).toBeInstanceOf(PostgresqlMergeService);
  });

  it("reports a driver failure as a merge error that leaks no password", async () => {
    expect.hasAssertions();

    vi.spyOn(DataSource.prototype, "initialize").mockRejectedValue(
      new Error("password authentication failed for hunter2-secret"),
    );

    const failure = await mergeUnreachable().catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(PostgresMergeError);
    expect(String(failure)).toContain("nothing was changed");
    expect(String(failure)).not.toContain("hunter2-secret");
  });

  it("reports a rejection that is not an error", async () => {
    expect.hasAssertions();

    vi.spyOn(DataSource.prototype, "initialize").mockRejectedValue("refused");

    await expect(mergeUnreachable()).rejects.toThrow(/refused/u);
  });

  describe("orderParentsFirst", () => {
    const service = new PostgresqlMergeService(
      new PostgresqlCredentialsService(),
      new PostgresqlTablesService(),
    );

    it("puts a parent before its child whatever order they are named in", () => {
      expect(
        service.orderParentsFirst(
          ["s.parts", "s.widgets"],
          [{ child: "s.parts", parent: "s.widgets" }],
        ),
      ).toStrictEqual(["s.widgets", "s.parts"]);
    });

    it("keeps the given order of tables no key relates", () => {
      expect(
        service.orderParentsFirst(["s.b", "s.a", "s.c"], []),
      ).toStrictEqual(["s.b", "s.a", "s.c"]);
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

  describe("declareCursorSql", () => {
    const service = new PostgresqlMergeService(
      new PostgresqlCredentialsService(),
      new PostgresqlTablesService(),
    );

    it("reads in key order through one cursor", () => {
      expect(
        service.declareCursorSql(
          '"s"."t"',
          { all: ["id", "name"], key: ["id"], primary: ["id"] },
          "merge_cursor_0",
        ),
      ).toContain(
        'DECLARE merge_cursor_0 NO SCROLL CURSOR FOR SELECT to_jsonb(batch)::text AS row FROM (SELECT "id", "name" FROM "s"."t" ORDER BY "id") AS batch',
      );
    });

    it("doubles a quote inside a column name", () => {
      expect(
        service.declareCursorSql(
          '"s"."t"',
          { all: ['we"ird'], key: ["id"], primary: ["id"] },
          "merge_cursor_0",
        ),
      ).toContain('"we""ird"');
    });
  });

  describe("upsertBatchSql", () => {
    const service = new PostgresqlMergeService(
      new PostgresqlCredentialsService(),
      new PostgresqlTablesService(),
    );

    it("updates only the non-key columns, and only when one differs", () => {
      const sql = service.upsertBatchSql('"s"."t"', {
        all: ["id", "name"],
        key: ["id"],
        primary: ["id"],
      });

      expect(sql).toContain(
        'ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name"',
      );
      expect(sql).toContain(
        'WHERE (target."name"::text) IS DISTINCT FROM (EXCLUDED."name"::text)',
      );
    });

    it("keeps the primary key of a row matched on a natural key", () => {
      const sql = service.upsertBatchSql('"s"."t"', {
        all: ["id", "code", "name"],
        key: ["code"],
        primary: ["id"],
      });

      expect(sql).toContain(
        'ON CONFLICT ("code") DO UPDATE SET "name" = EXCLUDED."name" WHERE',
      );
      expect(sql).not.toContain('"id" = EXCLUDED');
    });

    it("does nothing on conflict when every column is part of the key", () => {
      expect(
        service.upsertBatchSql('"s"."t"', {
          all: ["a", "b"],
          key: ["a", "b"],
          primary: ["a", "b"],
        }),
      ).toContain('ON CONFLICT ("a", "b") DO NOTHING');
    });
  });
});
