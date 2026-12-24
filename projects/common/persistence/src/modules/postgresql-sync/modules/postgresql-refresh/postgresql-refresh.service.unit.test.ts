import { DataSource } from "typeorm";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresqlRefreshService } from "./postgresql-refresh.service";

import type { PostgresqlRefreshOptions } from "./postgresql-refresh.types";

const moduleOptions = {
  providers: [PostgresqlCredentialsService, PostgresqlTablesService],
};

const OPTIONS: PostgresqlRefreshOptions = {
  connection: {
    database: "fixture_development",
    host: "127.0.0.1",
    password: "hunter2-secret",
    port: 1,
    username: "fixture_username",
  },
  dryRun: false,
  schema: "fixture",
  tables: ["fixture.widgets"],
};

/** Refreshes against a database answering `answer`; resolves the statements run. */
async function refreshWith(
  options: Partial<PostgresqlRefreshOptions>,
  answer: (sql: string) => unknown,
): Promise<{ names: string[]; statements: string[] }> {
  const statements: string[] = [];
  vi.spyOn(DataSource.prototype, "initialize").mockResolvedValue(
    new DataSource({ type: "postgres" }),
  );
  vi.spyOn(DataSource.prototype, "destroy").mockResolvedValue();
  vi.spyOn(DataSource.prototype, "query").mockImplementation(async (sql) => {
    statements.push(sql);
    return await Promise.resolve(answer(sql));
  });
  const { instance } = await buildTestingModule(
    PostgresqlRefreshService,
    moduleOptions,
  );
  const names = await instance.refresh({ ...OPTIONS, ...options });
  return { names, statements };
}

/** Two views, listed in the order to refresh them. */
const listed = (sql: string): unknown =>
  sql.startsWith("WITH")
    ? [{ name: "fixture.first" }, { name: "fixture.second" }]
    : [];

describe(PostgresqlRefreshService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlRefreshService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PostgresqlRefreshService);
  });

  it("analyzes the written tables, then refreshes the views in the listed order", async () => {
    expect.hasAssertions();

    const { names, statements } = await refreshWith({}, listed);

    expect(names).toStrictEqual(["fixture.first", "fixture.second"]);
    expect(statements.slice(1)).toStrictEqual([
      'ANALYZE "fixture"."widgets"',
      "REFRESH MATERIALIZED VIEW fixture.first",
      "REFRESH MATERIALIZED VIEW fixture.second",
    ]);
  });

  it("only lists the views on a dry run", async () => {
    expect.hasAssertions();

    const { names, statements } = await refreshWith({ dryRun: true }, listed);

    expect(names).toStrictEqual(["fixture.first", "fixture.second"]);
    expect(statements).toHaveLength(1);
  });

  it("analyzes nothing when the schema has no materialized views", async () => {
    expect.hasAssertions();

    const { names, statements } = await refreshWith({}, () => []);

    expect(names).toStrictEqual([]);
    expect(statements).toHaveLength(1);
  });

  it("names the view that failed, without the password", async () => {
    expect.hasAssertions();

    await expect(
      refreshWith({}, (sql) => {
        if (sql.startsWith("REFRESH")) throw new Error("hunter2-secret boom");
        return listed(sql);
      }),
    ).rejects.toThrow(
      /^Could not refresh the materialized view fixture\.first; the synced rows stay: Error: \*+ boom$/u,
    );
  });
});
