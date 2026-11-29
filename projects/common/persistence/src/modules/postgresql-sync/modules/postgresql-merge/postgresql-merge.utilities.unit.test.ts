import { describe, expect, it } from "vitest";

import {
  orderParentsFirst,
  quotePostgresIdentifier,
  readBatchSql,
  upsertBatchSql,
} from "./postgresql-merge.utilities";

describe("postgresql-merge utilities", () => {
  describe(orderParentsFirst, () => {
    it("puts a parent before its child whatever order they are named in", () => {
      expect(
        orderParentsFirst(
          ["s.parts", "s.widgets"],
          [{ child: "s.parts", parent: "s.widgets" }],
        ),
      ).toStrictEqual(["s.widgets", "s.parts"]);
    });

    it("keeps the given order of tables no key relates", () => {
      expect(orderParentsFirst(["s.b", "s.a", "s.c"], [])).toStrictEqual([
        "s.b",
        "s.a",
        "s.c",
      ]);
    });

    it("orders a chain of parents", () => {
      expect(
        orderParentsFirst(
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
        orderParentsFirst(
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
        orderParentsFirst(
          ["s.parts"],
          [{ child: "s.parts", parent: "s.other" }],
        ),
      ).toStrictEqual(["s.parts"]);
    });
  });

  describe(quotePostgresIdentifier, () => {
    it("doubles a quote inside the name", () => {
      expect(quotePostgresIdentifier('we"ird')).toBe('"we""ird"');
    });
  });

  describe(readBatchSql, () => {
    it("pages by the key so pages never overlap", () => {
      expect(
        readBatchSql('"s"."t"', { all: ["id", "name"], key: ["id"] }),
      ).toContain('FROM "s"."t" ORDER BY "id" LIMIT $1 OFFSET $2');
    });
  });

  describe(upsertBatchSql, () => {
    it("updates only the non-key columns, and only when one differs", () => {
      const sql = upsertBatchSql('"s"."t"', {
        all: ["id", "name"],
        key: ["id"],
      });

      expect(sql).toContain(
        'ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name"',
      );
      expect(sql).toContain(
        'WHERE (target."name"::text) IS DISTINCT FROM (EXCLUDED."name"::text)',
      );
    });

    it("does nothing on conflict when every column is part of the key", () => {
      expect(
        upsertBatchSql('"s"."t"', { all: ["a", "b"], key: ["a", "b"] }),
      ).toContain('ON CONFLICT ("a", "b") DO NOTHING');
    });
  });
});
