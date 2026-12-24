import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresMergeError } from "../../postgresql-merge.constants";

import { PostgresqlMergeLimitsService } from "./postgresql-merge-limits.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeTable } from "../../postgresql-merge.types";

/** A foreign key row as the catalog returns it: `child.<column>` to `parent.id`. */
function key(
  child: string,
  parent: string,
  { column = `${parent}_id`, notNull = true } = {},
): object {
  return {
    child: `fixture.${child}`,
    columns: [{ child: `"${column}"`, parent: '"id"' }],
    not_null: notNull,
    parent: `fixture.${parent}`,
    parent_name: `"fixture"."${parent}"`,
  };
}

/** The limit of each of `names`, keyed by bare table name. */
async function limitsOf(
  names: readonly string[],
  keys: readonly object[],
  filters: Readonly<Record<string, string>>,
  { matches = true } = {},
): Promise<{
  limits: Record<string, string | undefined>;
  statements: string[];
}> {
  const statements: string[] = [];
  const query = vi.fn<PostgresQuery>(async (sql) => {
    statements.push(sql);
    await Promise.resolve();
    if (sql.includes("pg_constraint")) return [...keys];
    return matches ? [{ found: 1 }] : [];
  });
  const { instance } = await buildTestingModule(PostgresqlMergeLimitsService);
  const limited = await instance.limitTables(query, {
    filters: new Map(
      Object.entries(filters).map(([name, condition]) => [
        `fixture.${name}`,
        condition,
      ]),
    ),
    tables: names.map((name) => table(name)),
  });
  return {
    limits: Object.fromEntries(
      limited.map((entry) => [
        entry.table.replace("fixture.", ""),
        entry.limit,
      ]),
    ),
    statements,
  };
}

/** A table as the catalog service describes it. */
function table(name: string): PostgresMergeTable {
  return {
    columns: { all: [], matchKey: [], nullable: [], primary: [] },
    links: [],
    map: undefined,
    name: `"fixture"."${name}"`,
    table: `fixture.${name}`,
  };
}

describe(PostgresqlMergeLimitsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlMergeLimitsService);

    expect(instance).toBeInstanceOf(PostgresqlMergeLimitsService);
  });

  it("limits a filtered table by its condition, in parentheses", async () => {
    expect.hasAssertions();

    const { limits, statements } = await limitsOf(["events"], [], {
      events: "a = 1 or b = 2",
    });

    expect(limits).toStrictEqual({ events: "(a = 1 or b = 2\n)" });
    expect(statements).toContain(
      'SELECT 1 AS found FROM "fixture"."events" WHERE (a = 1 or b = 2\n) LIMIT 1',
    );
  });

  it("semi-joins a child, and its grandchild, to the parents it keeps", async () => {
    expect.hasAssertions();

    const { limits } = await limitsOf(
      ["events", "links", "notes", "other"],
      [key("links", "events"), key("notes", "links")],
      { events: "month = 1" },
    );

    expect(limits).toStrictEqual({
      events: "(month = 1\n)",
      links:
        'EXISTS (SELECT 1 FROM (SELECT "id" FROM "fixture"."events" WHERE (month = 1\n)) AS l1 WHERE l1."id" = "fixture"."links"."events_id")',
      notes:
        'EXISTS (SELECT 1 FROM "fixture"."links" AS l1, (SELECT "id" FROM "fixture"."events" WHERE (month = 1\n)) AS l2 WHERE l1."id" = "fixture"."notes"."links_id" AND l2."id" = l1."events_id")',
      other: undefined,
    });
  });

  it("anti-joins a nullable key to the parents it leaves out, so a null key is kept", async () => {
    expect.hasAssertions();

    const { limits } = await limitsOf(
      ["events", "links"],
      [key("links", "events", { notNull: false })],
      { events: "month = 1" },
    );

    expect(limits["links"]).toBe(
      'NOT EXISTS (SELECT 1 FROM (SELECT "id" FROM "fixture"."events" WHERE (month = 1\n) IS NOT TRUE) AS l1 WHERE l1."id" = "fixture"."links"."events_id")',
    );
  });

  it("matches every column of a composite key", async () => {
    expect.hasAssertions();

    const { limits } = await limitsOf(
      ["events", "links"],
      [
        {
          child: "fixture.links",
          columns: [
            { child: '"day"', parent: '"on"' },
            { child: '"number"', parent: '"ordinal"' },
          ],
          not_null: true,
          parent: "fixture.events",
          parent_name: '"fixture"."events"',
        },
      ],
      { events: "true" },
    );

    expect(limits["links"]).toBe(
      'EXISTS (SELECT 1 FROM (SELECT "on", "ordinal" FROM "fixture"."events" WHERE (true\n)) AS l1 WHERE l1."on" = "fixture"."links"."day" AND l1."ordinal" = "fixture"."links"."number")',
    );
  });

  it("asks every limited parent of a child, and every filtered ancestor", async () => {
    expect.hasAssertions();

    const { limits } = await limitsOf(
      ["events", "tags", "links", "other"],
      [
        key("links", "events"),
        key("links", "tags"),
        key("links", "other"),
        key("tags", "events"),
      ],
      { events: "month = 1", tags: "kind = 2" },
    );

    expect(limits["links"]?.match(/EXISTS/gu)).toHaveLength(3);
    expect(limits["links"]).not.toContain('"other_id"');
    expect(limits["tags"]).toMatch(/^\(kind = 2\n\) AND EXISTS /u);
  });

  it.each([
    [
      "a table that references itself",
      ["events"],
      [key("events", "events", { column: "parent_id" })],
      "fixture.events",
    ],
    [
      "a child that references itself",
      ["events", "links"],
      [key("links", "events"), key("links", "links", { column: "parent_id" })],
      "fixture.links",
    ],
    [
      "a longer cycle below the filtered table",
      ["events", "links", "notes"],
      [key("links", "events"), key("notes", "links"), key("links", "notes")],
      "fixture.links, fixture.notes",
    ],
  ])("refuses %s, naming it", async (_name, names, keys, named) => {
    expect.hasAssertions();

    await expect(limitsOf(names, keys, { events: "true" })).rejects.toThrow(
      new PostgresMergeError(
        `Cannot limit rows by --filter: foreign keys lead from ${named} back to itself, so which rows to copy cannot be worked out. Sync without --filter.`,
      ),
    );
  });

  it("leaves a cycle no filter reaches alone", async () => {
    expect.hasAssertions();

    const { limits } = await limitsOf(
      ["events", "links", "other"],
      [
        key("events", "other"),
        key("other", "other", { column: "parent_id" }),
        key("links", "events"),
      ],
      { events: "true" },
    );

    expect(limits["other"]).toBeUndefined();
  });

  it("refuses a filtered table that is not synced, naming it", async () => {
    expect.hasAssertions();

    await expect(limitsOf(["events"], [], { links: "true" })).rejects.toThrow(
      /--filter names fixture\.links, which is not being synced/u,
    );
  });

  it("refuses a condition that matches no rows, naming it", async () => {
    expect.hasAssertions();

    await expect(
      limitsOf(["events"], [], { events: "month = 13" }, { matches: false }),
    ).rejects.toThrow(
      /--filter fixture\.events=month = 13 matches no rows of the source/u,
    );
  });
});
