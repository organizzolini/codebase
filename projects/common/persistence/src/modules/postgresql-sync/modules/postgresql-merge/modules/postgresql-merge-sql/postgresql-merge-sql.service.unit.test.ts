import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlMergeSqlService } from "./postgresql-merge-sql.service";

import type {
  PostgresMergeColumns,
  PostgresMergeLink,
  PostgresMergeTable,
} from "../../postgresql-merge.types";

/** A table as the merge describes it, its identifiers quoted as Postgres quotes them. */
function tableOf(
  columns: Partial<PostgresMergeColumns> & Pick<PostgresMergeColumns, "all">,
  links: readonly PostgresMergeLink[] = [],
  map?: string,
): PostgresMergeTable {
  return {
    columns: { matchKey: ["id"], nullable: [], primary: ["id"], ...columns },
    links,
    map,
    name: '"s"."t"',
    table: "s.t",
  };
}

describe(PostgresqlMergeSqlService, () => {
  let service: PostgresqlMergeSqlService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlMergeSqlService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlMergeSqlService);

    expect(instance).toBeInstanceOf(PostgresqlMergeSqlService);
  });

  describe("declareCursorSql", () => {
    it("reads in key order through one cursor", () => {
      expect(
        service.declareCursorSql(
          '"s"."t"',
          { all: ["id", "name"], matchKey: ["id"], primary: ["id"] },
          "merge_cursor_0",
        ),
      ).toContain(
        'DECLARE merge_cursor_0 NO SCROLL CURSOR FOR SELECT to_jsonb(merge_page)::text AS row FROM (SELECT id, name FROM "s"."t" ORDER BY id) AS merge_page',
      );
    });
  });

  describe("declareCursorSql with a self-reference", () => {
    it("reads parents first, then in key order, with each row's level", () => {
      const sql = service.declareCursorSql(
        '"s"."t"',
        {
          all: ["id", "name", "parent_id"],
          matchKey: ["name"],
          primary: ["id"],
          selfReference: "parent_id",
        },
        "merge_cursor_0",
      );

      expect(sql).toContain("ON child.parent_id = levels.id");
      expect(sql).toMatch(/ORDER BY levels\.level, merge_page\.name$/u);
    });
  });

  describe("declareCursorSql with a limit", () => {
    it("reads only the rows meeting it, still in key order", () => {
      expect(
        service.declareCursorSql(
          '"s"."t"',
          {
            all: ["id"],
            limit: "(id > 1\n)",
            matchKey: ["id"],
            primary: ["id"],
          },
          "merge_cursor_0",
        ),
      ).toContain('FROM "s"."t" WHERE (id > 1\n) ORDER BY id) AS merge_page');
    });
  });

  describe("quoteIdentifier", () => {
    it("doubles a quote inside an identifier", () => {
      expect(service.quoteIdentifier('we"ird')).toBe('"we""ird"');
    });
  });

  describe("upsertPageSql", () => {
    it("updates only the non-key columns, and only when one differs", () => {
      const details = tableOf({ all: ["id", "name"] });
      const sql = service.upsertPageSql(
        details,
        service.translatedRowsSql(details),
      );

      expect(sql).toContain(
        "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name",
      );
      expect(sql).toContain(
        "WHERE (target.name::text) IS DISTINCT FROM (EXCLUDED.name::text)",
      );
    });

    it("keeps the primary key of a row matched on a natural key", () => {
      const details = tableOf({
        all: ["id", "code", "name"],
        matchKey: ["code"],
      });
      const sql = service.upsertPageSql(
        details,
        service.translatedRowsSql(details),
      );

      expect(sql).toContain(
        "ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name WHERE",
      );
      expect(sql).not.toContain("id = EXCLUDED");
    });

    it("does nothing on conflict when every column is part of the key", () => {
      const details = tableOf({
        all: ["a", "b"],
        matchKey: ["a", "b"],
        primary: ["a", "b"],
      });

      expect(
        service.upsertPageSql(details, service.translatedRowsSql(details)),
      ).toContain("ON CONFLICT (a, b) DO NOTHING");
    });

    it("translates a linked column through its map, and leaves a deferred one out", () => {
      const details = tableOf({ all: ["id", "owner_id", "parent_id"] }, [
        {
          column: "owner_id",
          deferred: false,
          map: "pg_temp.merge_map_0",
          parent: "s.o",
        },
        {
          column: "parent_id",
          deferred: true,
          map: "pg_temp.merge_map_1",
          parent: "s.t",
        },
      ]);
      const rows = service.translatedRowsSql(details);
      const sql = service.upsertPageSql(details, rows);

      expect(rows).toContain("m0.target_id AS owner_id");
      expect(rows).toContain(
        "LEFT JOIN pg_temp.merge_map_0 AS m0 ON m0.source_id = p.owner_id",
      );
      expect(sql).toContain('INSERT INTO "s"."t" AS target (id, owner_id) ');
    });
  });

  describe("collisionSql", () => {
    it("looks for a collision only when the key is not the primary key", () => {
      const same = tableOf({ all: ["id"] });
      const natural = tableOf({
        all: ["id", "code"],
        matchKey: ["code"],
        nullable: ["code"],
      });

      expect(
        service.collisionSql(same, service.translatedRowsSql(same)),
      ).toBeUndefined();
      expect(
        service.collisionSql(natural, service.translatedRowsSql(natural)),
      ).toContain("WHERE NOT (ARRAY[t.code] = ARRAY[s.code])");
    });
  });

  describe("fillMapSql", () => {
    it("fills a map only for a table something points at", () => {
      const lone = tableOf({ all: ["id"] });
      const pointed = tableOf({ all: ["id"] }, [], "pg_temp.merge_map_0");

      expect(
        service.fillMapSql(lone, service.translatedRowsSql(lone)),
      ).toBeUndefined();
      expect(
        service.fillMapSql(pointed, service.translatedRowsSql(pointed)),
      ).toContain(
        "INSERT INTO pg_temp.merge_map_0 (source_id, target_id) SELECT s.id, t.id",
      );
    });

    it("matches a nullable key column by a comparison that can be hashed", () => {
      const details = tableOf(
        {
          all: ["id", "code", "kind"],
          matchKey: ["kind", "code"],
          nullable: ["code"],
        },
        [],
        "pg_temp.merge_map_0",
      );

      expect(
        service.fillMapSql(details, service.translatedRowsSql(details)),
      ).toContain("ON t.kind = s.kind AND ARRAY[t.code] = ARRAY[s.code]");
    });
  });
});
