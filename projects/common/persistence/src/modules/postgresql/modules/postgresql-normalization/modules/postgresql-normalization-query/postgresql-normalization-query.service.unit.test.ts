import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresNormalizationUntestedError } from "./postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "./postgresql-normalization-query.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";

describe(PostgresqlNormalizationQueryService, () => {
  let service: PostgresqlNormalizationQueryService;

  /** Fails the statements `fails` matches, with the error Postgres would give. */
  const failing = (
    code: string,
    fails: (sql: string) => boolean,
  ): ReturnType<typeof vi.fn<PostgresQuery>> =>
    vi.fn<PostgresQuery>(async (sql) => {
      await Promise.resolve();
      if (fails(sql)) {
        throw Object.assign(new Error("refused"), { code });
      }
      return [];
    });

  const statements = (query: ReturnType<typeof failing>): string[] =>
    query.mock.calls.map(([sql]) => sql);

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationQueryService,
      { providers: [PostgresqlTablesService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationQueryService,
      { mocks: [PostgresqlTablesService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationQueryService);
  });

  it("undoes a query that worked too, so that its locks go", async () => {
    const query = vi.fn<PostgresQuery>().mockResolvedValue([{ rows: 1 }]);

    await expect(service.run(query, "SELECT $1", [1])).resolves.toStrictEqual([
      { rows: 1 },
    ]);
    expect(query.mock.calls).toStrictEqual([
      ["SAVEPOINT normalization"],
      ["SELECT $1", [1]],
      ["ROLLBACK TO SAVEPOINT normalization"],
      ["RELEASE SAVEPOINT normalization"],
    ]);
  });

  it.each([
    ["57014", "a query was canceled, for example by the statement timeout"],
    ["55P03", "another session kept it locked"],
    ["42P01", "it changed while the run was going on"],
    ["42501", "it changed while the run was going on"],
    ["42703", "it changed while the run was going on"],
    ["42883", "a type that Postgres cannot compare"],
    ["42804", "a type that Postgres cannot compare"],
  ])("undoes a query failing with %s and says why", async (code, reason) => {
    const query = failing(code, (sql) => sql === "SELECT 1");

    await expect(service.run(query, "SELECT 1")).rejects.toThrow(
      expect.objectContaining({
        message: reason,
        name: PostgresNormalizationUntestedError.name,
      }),
    );
    expect(statements(query)).toStrictEqual([
      "SAVEPOINT normalization",
      "SELECT 1",
      "ROLLBACK TO SAVEPOINT normalization",
      "RELEASE SAVEPOINT normalization",
    ]);
  });

  it.each([
    Object.assign(new Error("out of memory"), { code: "53200" }),
    new Error("connection lost"),
  ])("rethrows %s as it came", async (error) => {
    expect.hasAssertions();

    const query = vi
      .fn<PostgresQuery>()
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(error);

    await expect(service.run(query, "SELECT 1")).rejects.toBe(error);
  });

  it("asks about each column only when they do not all compare", async () => {
    const query = failing("42883", (sql) => sql.includes('"payload"'));

    await expect(
      service.listIncomparable(query, "sample.items", ["id"]),
    ).resolves.toStrictEqual([]);
    expect(query).toHaveBeenCalledTimes(4);
    await expect(
      service.listIncomparable(query, "sample.items", ["id", "payload"]),
    ).resolves.toStrictEqual(["payload"]);
  });

  it("asks nothing about no columns", async () => {
    const query = vi.fn<PostgresQuery>();

    await expect(
      service.listIncomparable(query, "sample.items", []),
    ).resolves.toStrictEqual([]);
    expect(query).not.toHaveBeenCalled();
  });

  it.each([
    ["57014", "statement timeout"],
    ["55P03", "locked"],
  ])("does not blame a type for %s", async (code, reason) => {
    expect.hasAssertions();

    const query = failing(code, (sql) => sql.startsWith("SELECT"));

    await expect(
      service.listIncomparable(query, "sample.items", ["id"]),
    ).rejects.toThrow(reason);
  });

  it.each([
    [10, 0, 10],
    [11, 500, 500],
    [11, 0, 11],
  ])(
    "counts a table of %d rows that the planner puts at %d as %d",
    async (rows, planned, counted) => {
      const query = vi.fn<PostgresQuery>(async (sql) => {
        await Promise.resolve();
        return [
          sql.startsWith("EXPLAIN")
            ? { "QUERY PLAN": [{ Plan: { "Plan Rows": planned } }] }
            : { rows },
        ];
      });

      await expect(service.countTable(query, "sample.items", 10)).resolves.toBe(
        counted,
      );
    },
  );

  it("quotes a column with a quote in its name", () => {
    expect(service.quoteColumn('Say "hi"')).toBe('"Say ""hi"""');
  });
});
