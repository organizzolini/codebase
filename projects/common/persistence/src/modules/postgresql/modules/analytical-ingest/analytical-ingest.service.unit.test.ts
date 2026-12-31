import { readFile } from "node:fs/promises";

import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYTICAL_SETTINGS_URL } from "../../../../../testing/postgres-container/postgres-container.constants";
import { analyticalSettingValue } from "../../../../../testing/postgres-container/postgres-container.utilities";

import {
  ANALYTICAL_SNAPSHOT_SQL,
  CRON_DATABASE,
  RECYCLE_TIMEOUT_MILLISECONDS,
  RESET_DUCKLAKE_THREADS_SQL,
  TAKE_ANALYTICAL_QUERY_PLACE_SQL,
} from "./analytical-ingest.constants";
import { AnalyticalIngestService } from "./analytical-ingest.service";

import type { AnalyticalStatement } from "../../postgresql.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { EntityManager, QueryRunner } from "typeorm";
import type { MockInstance } from "vitest";

// 🧩 Helpers

/** A data source whose queries, and repairs, run `answer`. */
function fakeDataSource(answer: (sql: string) => unknown): DataSource {
  return createMock<DataSource>({
    createQueryRunner: () => {
      const runner = createMock<QueryRunner>({ isTransactionActive: true });
      runner.query.mockImplementation(async (sql: string) =>
        /^(?:query|call) /.test(sql)
          ? await answer(sql.replace("\norder by 1", ""))
          : [],
      );
      return runner;
    },
    options: { schema: "fixture", type: "postgres" },
  });
}

/** Answers for the cron database, noting in `steps` what it is asked. */
function fakePlaces(steps: string[] = []): {
  destroy: ReturnType<typeof vi.fn>;
  initialize: MockInstance<DataSource["initialize"]>;
} {
  const destroy = vi.fn<() => Promise<void>>();
  const manager = createMock<EntityManager>();
  manager.query.mockImplementation(async (sql: string) => {
    await Promise.resolve();
    steps.push(sql);
  });
  const places = createMock<DataSource>({ destroy });
  places.transaction.mockImplementation(
    async (run: ((place: EntityManager) => Promise<unknown>) | string) => {
      try {
        return typeof run === "string" ? undefined : await run(manager);
      } finally {
        steps.push("place freed");
      }
    },
  );

  return {
    destroy,
    initialize: vi
      .spyOn(DataSource.prototype, "initialize")
      .mockResolvedValue(places),
  };
}

/** `sql`, sorted by its first column. */
function sorted(sql: string): AnalyticalStatement {
  return { sort: ["1"], sql };
}

describe(AnalyticalIngestService, () => {
  let logger: BuiltTestingModule<AnalyticalIngestService>["logger"];
  let service: AnalyticalIngestService;

  beforeAll(async () => {
    ({ instance: service, logger } = await buildTestingModule(
      AnalyticalIngestService,
    ));
  });

  beforeEach(() => {
    fakePlaces();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AnalyticalIngestService);

    expect(instance).toBeInstanceOf(AnalyticalIngestService);
  });

  it("validates names before installing or uninstalling", async () => {
    const { instance } = await buildTestingModule(AnalyticalIngestService);
    const queryRunner = createMock<QueryRunner>();

    await expect(
      instance.install(queryRunner, "Fixture", ["event"]),
    ).rejects.toThrow("Invalid identifier");
    await expect(instance.uninstall(queryRunner, "Fixture")).rejects.toThrow(
      "Invalid identifier",
    );
  });

  // Only superusers may read `cron.database_name`, so the helper repeats it.
  it("schedules on the database the analytical settings name", async () => {
    const settings = await readFile(ANALYTICAL_SETTINGS_URL, "utf8");

    expect(analyticalSettingValue(settings, "cron.database_name")).toBe(
      CRON_DATABASE,
    );
  });

  it.each(["Fixture", "fixture; drop table x", 'a"b'])(
    "rejects %s, which is not a plain identifier",
    async (name) => {
      const queryRunner = createMock<QueryRunner>();

      await expect(
        service.install(queryRunner, name, ["event"]),
      ).rejects.toThrow("Invalid identifier");
      await expect(
        service.install(queryRunner, "fixture", [name]),
      ).rejects.toThrow("Invalid identifier");
    },
  );

  it("refuses a data source that is not Postgres", async () => {
    const queryRunner = createMock<QueryRunner>({
      dataSource: { options: { type: "mysql" } },
    });

    await expect(service.uninstall(queryRunner, "fixture")).rejects.toThrow(
      "needs a Postgres data source",
    );
  });

  it("reads the latest snapshot id with one query", async () => {
    const query = vi.fn<() => Promise<unknown>>();
    query.mockResolvedValue([{ snapshot: "42" }]);
    const dataSource = createMock<DataSource>({ query });

    await expect(service.readSnapshot(dataSource)).resolves.toBe("42");
    expect(query).toHaveBeenCalledExactlyOnceWith(ANALYTICAL_SNAPSHOT_SQL);
  });

  it("runs a query while holding one of the shared places, opened once", async () => {
    const steps: string[] = [];
    const places = fakePlaces(steps);
    const dataSource = fakeDataSource((sql) => {
      steps.push(sql);
      return [];
    });
    const { instance } = await buildTestingModule(AnalyticalIngestService);

    await instance.query(dataSource, sorted("query 1"));
    await instance.query(dataSource, sorted("query 2"));
    await instance.onApplicationShutdown();
    await instance.onApplicationShutdown();

    const query = (sql: string): string[] => [
      TAKE_ANALYTICAL_QUERY_PLACE_SQL,
      sql,
      "place freed",
    ];

    expect(steps).toStrictEqual([...query("query 1"), ...query("query 2")]);
    expect(places.initialize).toHaveBeenCalledTimes(1);
    expect(places.destroy).toHaveBeenCalledTimes(1);
  });

  it("connects again after the places could not be reached", async () => {
    const { initialize } = fakePlaces();
    initialize.mockRejectedValueOnce(new Error("no connection"));
    const { instance } = await buildTestingModule(AnalyticalIngestService);
    const dataSource = fakeDataSource(() => []);

    await expect(instance.query(dataSource, sorted("query 1"))).rejects.toThrow(
      "no connection",
    );
    await expect(
      instance.query(dataSource, sorted("query 1")),
    ).resolves.toStrictEqual([]);
  });

  it("throws the query's error when the session cannot be repaired", async () => {
    const repairs: string[] = [];
    const dataSource = fakeDataSource((sql) => {
      if (!sql.startsWith("call ")) throw new Error("bad cast");
      repairs.push(sql);
      throw new Error("server gone");
    });

    await expect(
      service.query(dataSource, sorted("query bad")),
    ).rejects.toThrow("bad cast");
    expect(repairs).toStrictEqual(["call ducklake.recycle_ddb()"]);
  });

  it("sets each query's DuckLake threads, or the server's, before running it", async () => {
    const runner = createMock<QueryRunner>({ isTransactionActive: true });
    runner.query.mockResolvedValue([]);
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
      options: { schema: "fixture", type: "postgres" },
    });

    await service.query(dataSource, { ...sorted("query"), threads: 2 });
    await service.query(dataSource, sorted("query without"));

    const statements = runner.query.mock.calls.map(([sql]) => sql);

    expect(statements.filter((sql) => sql.includes("threads"))).toStrictEqual([
      "SELECT ducklake.raw_query('SET threads = 2')",
      RESET_DUCKLAKE_THREADS_SQL,
    ]);
    expect(
      statements.indexOf("SELECT ducklake.raw_query('SET threads = 2')"),
    ).toBeLessThan(statements.indexOf("query\norder by 1"));
    expect(statements.indexOf(RESET_DUCKLAKE_THREADS_SQL)).toBeLessThan(
      statements.indexOf("query without\norder by 1"),
    );
  });

  it("appends the sort to the statement, past a trailing comment", async () => {
    const runner = createMock<QueryRunner>({ isTransactionActive: true });
    runner.query.mockResolvedValue([]);
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
      options: { schema: "fixture", type: "postgres" },
    });

    await service.query(dataSource, {
      sort: [`"rows" desc`, "position"],
      sql: "query -- trailing comment",
    });

    expect(runner.query).toHaveBeenCalledWith(
      `query -- trailing comment\norder by "rows" desc, position`,
      [],
    );
  });

  it("bounds each statement's time, inside the transaction", async () => {
    const runner = createMock<QueryRunner>({ isTransactionActive: true });
    runner.query.mockResolvedValue([]);
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
      options: { schema: "fixture", type: "postgres" },
    });

    await service.query(dataSource, sorted("query"));

    expect(runner.query).toHaveBeenCalledWith(
      "SET LOCAL statement_timeout = '60s'",
    );
  });

  it("frees the query's memory before the commit can hand the session on", async () => {
    const runner = createMock<QueryRunner>({ isTransactionActive: true });
    runner.query.mockResolvedValue([]);
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
      options: { schema: "fixture", type: "postgres" },
    });

    await service.query(dataSource, sorted("query"));

    expect(runner.query.mock.calls.slice(-2)).toStrictEqual([
      ["query\norder by 1", []],
      ["SELECT ducklake.raw_query(format('SET memory_limit = %L', '16MB'))"],
    ]);

    const [commit] = runner.commitTransaction.mock.invocationCallOrder;

    expect(commit).toBeGreaterThan(
      Math.max(...runner.query.mock.invocationCallOrder),
    );
  });

  it("recycles when the rollback fails, then logs and destroys the session", async () => {
    const end = vi.fn<() => Promise<void>>().mockResolvedValue();
    logger.error.mockClear();
    const runner = createMock<QueryRunner>({ isTransactionActive: true });
    runner.connect.mockResolvedValue({ end });
    runner.rollbackTransaction.mockRejectedValue(new Error("server gone"));
    runner.query.mockImplementation(async (sql: string) =>
      sql.startsWith("query bad") ? Promise.reject(new Error("bad cast")) : [],
    );
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
      options: { schema: "fixture", type: "postgres" },
    });

    await expect(
      service.query(dataSource, sorted("query bad")),
    ).rejects.toThrow("bad cast");
    expect(runner.query).toHaveBeenCalledWith("call ducklake.recycle_ddb()");
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "💥 Failed repairing an analytical session",
      undefined,
      { failures: ["Error: server gone"] },
    );
    expect(end).toHaveBeenCalledExactlyOnceWith();
  });

  it("destroys a session whose recycle does not finish in time", async () => {
    vi.useFakeTimers();
    const end = vi.fn<() => Promise<void>>().mockResolvedValue();
    logger.error.mockClear();
    const runner = createMock<QueryRunner>({ isTransactionActive: true });
    runner.connect.mockResolvedValue({ end });
    runner.query.mockImplementation(async (sql: string) => {
      if (sql.startsWith("query bad")) throw new Error("bad cast");
      // The recycle hangs for ever.
      return sql.startsWith("call ") ? new Promise(() => {}) : [];
    });
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
      options: { schema: "fixture", type: "postgres" },
    });

    const settled = Promise.allSettled([
      service.query(dataSource, sorted("query bad")),
    ]);
    await vi.advanceTimersByTimeAsync(RECYCLE_TIMEOUT_MILLISECONDS);

    await expect(settled).resolves.toMatchObject([
      { reason: { message: "bad cast" }, status: "rejected" },
    ]);

    expect(end).toHaveBeenCalledExactlyOnceWith();
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "💥 Failed repairing an analytical session",
      undefined,
      { failures: ["Error: The recycle did not finish in 5000 ms"] },
    );
    expect(runner.release).toHaveBeenCalledExactlyOnceWith();

    vi.useRealTimers();
  });

  it("refuses a query without a schema on a Postgres data source", async () => {
    const dataSource = createMock<DataSource>({
      options: { type: "mysql" },
    });

    await expect(service.query(dataSource, sorted("query"))).rejects.toThrow(
      "needs a schema on a Postgres data source",
    );
  });

  it("throws the error that stopped the transaction from starting", async () => {
    const runner = createMock<QueryRunner>({ isTransactionActive: false });
    runner.startTransaction.mockRejectedValue(new Error("no connection"));
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
      options: { schema: "fixture", type: "postgres" },
    });

    await expect(service.query(dataSource, sorted("query"))).rejects.toThrow(
      "no connection",
    );
  });
});
