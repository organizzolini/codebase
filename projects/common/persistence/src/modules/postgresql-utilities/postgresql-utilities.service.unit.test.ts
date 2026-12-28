import fs from "node:fs";
import path from "node:path";

import { DataSource, QueryFailedError } from "typeorm";
import {
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vitest";

import { ExecutionService } from "@codebase/processes";
import { processFailure, useTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { mockDataSource, mockProcesses } from "../../../testing/mocks";

import { PostgresqlCredentialsService } from "./modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlDumpService } from "./modules/postgresql-dump/postgresql-dump.service";
import { PostgresqlTablesService } from "./modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlViewsService } from "./modules/postgresql-views/postgresql-views.service";
import {
  POSTGRES_CLIENT_MAXIMUM_BUFFER_BYTES,
  POSTGRES_READING_VIEWS_SQL,
  PostgresClientError,
  PostgresClientToolError,
  PostgresListTablesError,
  PostgresReferencedTablesError,
  PostgresTriggersError,
} from "./postgresql-utilities.constants";
import { PostgresqlUtilitiesService } from "./postgresql-utilities.service";

import type {
  PostgresDumpEntry,
  PostgresDumpOptions,
  PostgresQuery,
  PostgresRestoreOptions,
  PostgresUriConnection,
} from "./postgresql-utilities.types";

/** The real services the client tools service injects. */
const PROVIDERS = [
  PostgresqlCredentialsService,
  PostgresqlDumpService,
  PostgresqlTablesService,
  PostgresqlViewsService,
  ExecutionService,
];

const CONNECTION: PostgresUriConnection = {
  database: "fixture_development",
  host: "database.example.com",
  password: "hunter2-secret",
  port: 5432,
  username: "fixture_username",
};

/** A dump of two tables' definitions and rows, as `list` reads it. */
const CONTENTS: readonly PostgresDumpEntry[] = [
  { dependencies: [], id: 3496, kind: "header" },
  { dependencies: [], id: 221, kind: "table", table: "fixture.widgets" },
  { dependencies: [], id: 222, kind: "table", table: "archive.parts" },
  { dependencies: [221], id: 3490, kind: "data", table: "fixture.widgets" },
  { dependencies: [222], id: 3491, kind: "data", table: "archive.parts" },
  { dependencies: [221], id: 3334, kind: "other" },
];

const RESTORE: PostgresRestoreOptions = {
  connection: CONNECTION,
  content: { data: true, ddl: false },
  contents: CONTENTS,
  file: "/tmp/fixture.dump",
  tables: ["fixture.widgets"],
};

/** Where the mocked pg_dump writes, so no run leaves a file behind. */
const DUMP_DIRECTORY = useTemporaryDirectory("client-dump");

/** What a dump into the temporary directory is asked for. */
const dumpOptions = (): PostgresDumpOptions => ({
  connection: CONNECTION,
  content: { data: true, ddl: true },
  file: path.join(DUMP_DIRECTORY(), "fixture.dump"),
  tables: ["fixture.widgets"],
});

/** One statement a fake query function was given. */
interface Statement {
  readonly parameters: readonly unknown[];
  readonly sql: string;
}

/**
 * A query function that records each statement and answers it with what
 * `answer` returns or throws for it.
 */
function fakeQuery(answer: (sql: string) => unknown[] = () => []): {
  query: PostgresQuery;
  statements: Statement[];
} {
  const statements: Statement[] = [];
  const query: PostgresQuery = async (sql, parameters = []) =>
    new Promise((resolve) => {
      statements.push({ parameters, sql });
      resolve(answer(sql));
    });
  return { query, statements };
}

/** The error Postgres raises for a truncate an unselected table blocks. */
function featureNotSupported(): QueryFailedError {
  return new QueryFailedError(
    "TRUNCATE",
    [],
    Object.assign(
      new Error(
        "cannot truncate a table referenced in a foreign key constraint",
      ),
      { code: "0A000" },
    ),
  );
}

describe(PostgresqlUtilitiesService, () => {
  let service: PostgresqlUtilitiesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlUtilitiesService,
      { providers: PROVIDERS },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlUtilitiesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(PostgresqlUtilitiesService);
  });

  describe("parsePostgresMajorVersion", () => {
    it.each([
      ["pg_dump (PostgreSQL) 18.6", 18],
      ["pg_restore (PostgreSQL) 18.0\n", 18],
      ["pg_dump (PostgreSQL) 18beta1", 18],
      ["pg_dump (PostgreSQL) 17.6", 17],
      ["pg_dump (PostgreSQL) 16.4 (Ubuntu 16.4-1.pgdg22.04+1)", 16],
    ])("reads the major version from %j", (output, major) => {
      expect(service.parsePostgresMajorVersion(output)).toBe(major);
    });

    it.each(["", "   \n", "command not found", "pg_dump (PostgreSQL) dev"])(
      "reads nothing from unexpected output %j",
      (output) => {
        expect(service.parsePostgresMajorVersion(output)).toBeUndefined();
      },
    );
  });

  describe("ensureTool", () => {
    it("runs --version and accepts major version 18, without credentials", async () => {
      const spawned = mockProcesses({
        version: { stdout: "pg_restore (PostgreSQL) 18.6\n" },
      });

      await expect(service.ensureTool("pg_restore")).resolves.toBeUndefined();

      expect(spawned).toStrictEqual([
        expect.objectContaining({ args: ["--version"], file: "pg_restore" }),
      ]);
      expect(spawned[0]?.environment?.["PGPASSWORD"]).toBeUndefined();
    });

    it("fails a missing binary, naming the setup script", async () => {
      mockProcesses({
        version: { error: processFailure("ENOENT", "spawn pg_dump ENOENT") },
      });

      const failure = service.ensureTool("pg_dump");

      await expect(failure).rejects.toThrow(PostgresClientToolError);
      await expect(failure).rejects.toThrow(
        "pg_dump was not found on your PATH. Install the PostgreSQL 18 client tools by running scripts/local/software/database.sh.",
      );
    });

    it("fails a wrong major version, naming the version found and the setup script", async () => {
      mockProcesses({ version: { stdout: "pg_dump (PostgreSQL) 16.4\n" } });

      await expect(service.ensureTool("pg_dump")).rejects.toThrow(
        "pg_dump is major version 16, but 18 is required. Install the PostgreSQL 18 client tools by running scripts/local/software/database.sh.",
      );
    });

    it("fails a binary that exits non-zero, naming the setup script", async () => {
      mockProcesses({
        version: { error: processFailure(1), stderr: "boom\n" },
      });

      await expect(service.ensureTool("pg_dump")).rejects.toThrow(
        /pg_dump could not report its version: boom\. Install .*database\.sh/u,
      );
    });

    it("says so when a binary that exits non-zero printed nothing", async () => {
      mockProcesses({ version: { error: processFailure(1) } });

      await expect(service.ensureTool("pg_dump")).rejects.toThrow(
        "pg_dump could not report its version: no error output. Install",
      );
    });

    it("fails unexpected --version output, naming the setup script", async () => {
      mockProcesses({ version: { stdout: "something else entirely\n" } });

      await expect(service.ensureTool("pg_dump")).rejects.toThrow(
        /pg_dump reported an unrecognized version: "something else entirely"\. Install .*database\.sh/u,
      );
    });
  });

  describe("dump", () => {
    it("runs pg_dump to a custom-format file for exactly the given tables", async () => {
      const spawned = mockProcesses();

      const options = dumpOptions();

      await service.dump({
        ...options,
        content: { data: true, ddl: false },
        tables: ["fixture.widgets", "archive.parts"],
      });

      expect(spawned).toStrictEqual([
        expect.objectContaining({
          args: [
            "--format=custom",
            `--file=${options.file}`,
            "--no-password",
            "--strict-names",
            "--data-only",
            "--table=fixture.widgets",
            "--table=archive.parts",
          ],
          file: "pg_dump",
        }),
      ]);
    });

    it("passes the credentials through the environment, never the arguments", async () => {
      const spawned = mockProcesses();

      await service.dump(dumpOptions());

      expect(spawned[0]?.args.join(" ")).not.toContain(CONNECTION.password);
      expect(spawned[0]?.environment).toMatchObject({
        PGDATABASE: "fixture_development",
        PGHOST: "database.example.com",
        PGPASSWORD: CONNECTION.password,
        PGPORT: "5432",
        PGUSER: "fixture_username",
      });
    });

    it("surfaces pg_dump's own error text, masked, with its exit code", async () => {
      mockProcesses({
        error: processFailure(1),
        stderr: `pg_dump: error: connection failed: password "${CONNECTION.password}" rejected\n`,
      });

      const failure = service.dump({
        ...dumpOptions(),
        content: { data: false, ddl: true },
      });

      await expect(failure).rejects.toThrow(PostgresClientError);
      await expect(failure).rejects.toThrow(
        'pg_dump failed with exit code 1: pg_dump: error: connection failed: password "****" rejected',
      );
      await expect(failure).rejects.not.toThrow(CONNECTION.password);
    });

    it("runs pg_dump in exactly the connection's environment, with the shell's PG variables overridden", async () => {
      vi.stubEnv("PGPORT", "1");
      onTestFinished(() => {
        vi.unstubAllEnvs();
      });
      const executeAsync = vi.spyOn(ExecutionService.prototype, "executeAsync");
      mockProcesses();

      await service.dump(dumpOptions());

      const [, options] = executeAsync.mock.calls[0] ?? [];

      expect(options).toMatchObject({
        maxBuffer: POSTGRES_CLIENT_MAXIMUM_BUFFER_BYTES,
        replaceEnvironment: true,
      });
      expect(options?.env?.["PGPORT"]).toBe("5432");
      expect(options?.env?.["PATH"]).toBe(process.env["PATH"]);
    });

    it("explains a pg_dump that could not be started at all", async () => {
      mockProcesses({
        error: processFailure("ENOENT", "spawn pg_dump ENOENT"),
      });

      await expect(service.dump(dumpOptions())).rejects.toThrow(
        "pg_dump could not be run: spawn pg_dump ENOENT",
      );
    });
  });

  describe("list", () => {
    it("lists the dump's contents with pg_restore, connecting to nothing", async () => {
      const spawned = mockProcesses({
        list: {
          stdout: [
            "; Selected TOC Entries:",
            "221; 1259 16386 TABLE fixture widgets fixture_username",
            "3490; 0 16386 TABLE DATA fixture widgets fixture_username",
            ";\tdepends on: 221",
          ].join("\n"),
        },
      });

      await expect(service.list("/tmp/fixture.dump")).resolves.toStrictEqual([
        { dependencies: [], id: 221, kind: "table", table: "fixture.widgets" },
        {
          dependencies: [221],
          id: 3490,
          kind: "data",
          table: "fixture.widgets",
        },
      ]);
      expect(spawned).toStrictEqual([
        expect.objectContaining({
          args: ["--list", "--verbose", "/tmp/fixture.dump"],
          file: "pg_restore",
        }),
      ]);
      expect(
        Object.keys(spawned[0]?.environment ?? {}).filter((key) =>
          key.startsWith("PG"),
        ),
      ).toStrictEqual([]);
    });

    it("surfaces pg_restore's own error for a file that is not a dump", async () => {
      mockProcesses({
        list: {
          error: processFailure(1),
          stderr:
            "pg_restore: error: input file does not appear to be a valid archive\n",
        },
      });

      await expect(service.list("notes.txt")).rejects.toThrow(
        "pg_restore failed with exit code 1: pg_restore: error: input file does not appear to be a valid archive",
      );
    });
  });

  describe("restore", () => {
    it("restores only the selected tables' entries in one transaction, credentials in the environment", async () => {
      const spawned = mockProcesses();

      await service.restore(RESTORE);

      expect(spawned).toStrictEqual([
        expect.objectContaining({
          args: [
            "--dbname=fixture_development",
            "--no-password",
            "--single-transaction",
            "--exit-on-error",
            "--no-owner",
            "--no-privileges",
            "--data-only",
            expect.stringMatching(/^--use-list=/u) as unknown,
            "/tmp/fixture.dump",
          ],
          environment: expect.objectContaining({
            PGHOST: "database.example.com",
            PGPASSWORD: CONNECTION.password,
          }) as unknown,
          file: "pg_restore",
          useList: "3496;\n221;\n3490;\n3334;\n",
        }),
      ]);
      expect(spawned[0]?.args.join(" ")).not.toContain(CONNECTION.password);
    });

    it.each([
      [{ data: false, ddl: true }, ["--schema-only"]],
      [{ data: true, ddl: true }, []],
    ])("maps %o to the pg_restore flags %o", async (content, flags) => {
      const spawned = mockProcesses();
      mockDataSource();

      await service.restore({ ...RESTORE, content });

      expect(spawned[0]?.args.slice(6, -2)).toStrictEqual(flags);
    });

    it("runs the triggers of the tables it recreated, and of nothing else selected", async () => {
      mockProcesses();
      const query = mockDataSource();

      await service.restore(RESTORE);

      expect(query).not.toHaveBeenCalled();

      await service.restore({
        ...RESTORE,
        content: { data: true, ddl: true },
        tables: ["fixture.widgets", "fixture.widget_totals"],
      });

      expect(query.mock.calls).toStrictEqual([
        ['DELETE FROM "fixture"."widgets" WHERE false'],
      ]);
    });

    it.each([
      [new Error(`login failed for ${CONNECTION.password}`), "login failed"],
      ["refused", "refused"],
    ])(
      "says the tables were restored when running their triggers fails with %s",
      async (failure, detail) => {
        mockProcesses();
        mockDataSource().mockRejectedValue(failure);

        const restoring = service.restore({
          ...RESTORE,
          content: { data: true, ddl: true },
        });

        await expect(restoring).rejects.toThrow(PostgresTriggersError);
        await expect(restoring).rejects.toThrow(detail);
        await expect(restoring).rejects.toThrow(
          'run in the target: DELETE FROM "fixture"."widgets" WHERE false',
        );
        await expect(restoring).rejects.not.toThrow(CONNECTION.password);
      },
    );

    it("puts back the views that read the tables, all in one transaction", async () => {
      const spawned = mockProcesses({ stdout: "psql (PostgreSQL) 18.4\n" });
      const query = mockDataSource().mockResolvedValueOnce([
        { isMaterialized: true, name: "reports.totals" },
        { isMaterialized: false, name: 'reports."Names"' },
      ]);

      await service.restore({
        ...RESTORE,
        clean: true,
        content: { data: true, ddl: true },
      });

      expect(query.mock.calls[0]?.[1]).toStrictEqual([['"fixture"."widgets"']]);
      expect(
        spawned.map(({ args, file }) => [
          file,
          ...args.map((argument) => argument.replace(/=.*\/(?=[^/]+$)/u, "=")),
        ]),
      ).toStrictEqual([
        ["pg_dump", "--version"],
        ["psql", "--version"],
        [
          "pg_restore",
          "--file=replace-tables.sql",
          "--no-owner",
          "--no-privileges",
          "--clean",
          "--if-exists",
          "--use-list=restore.list",
          "/tmp/fixture.dump",
        ],
        [
          "pg_dump",
          "--file=recreate-views.sql",
          "--no-password",
          "--strict-names",
          "--table=reports.totals",
          '--table=reports."Names"',
        ],
        [
          "psql",
          "--no-password",
          "--no-psqlrc",
          "--quiet",
          "--set=ON_ERROR_STOP=1",
          "--single-transaction",
          "--file=drop-views.sql",
          "--file=replace-tables.sql",
          "--file=recreate-views.sql",
        ],
      ]);
      expect(spawned.at(-1)?.environment).toMatchObject({
        PGDATABASE: CONNECTION.database,
        PGPASSWORD: CONNECTION.password,
      });
    });

    it.each([
      ["without clean", { clean: false, content: { data: true, ddl: true } }],
      ["of rows alone", { clean: true, content: { data: true, ddl: false } }],
    ])(
      "looks for no views in a restore %s, which drops no table",
      async (_, options) => {
        const spawned = mockProcesses();
        const query = mockDataSource();

        await service.restore({ ...RESTORE, ...options });

        expect(query).not.toHaveBeenCalledWith(
          POSTGRES_READING_VIEWS_SQL,
          expect.anything(),
        );
        expect(spawned.map(({ file }) => file)).toStrictEqual(["pg_restore"]);
      },
    );

    it("runs no trigger when the restore fails", async () => {
      mockProcesses({ error: processFailure(1), stderr: "boom\n" });
      const query = mockDataSource();

      await expect(
        service.restore({ ...RESTORE, content: { data: true, ddl: true } }),
      ).rejects.toThrow(PostgresClientError);

      expect(query).not.toHaveBeenCalled();
    });

    it("removes the list it wrote, whether the restore succeeds or fails", async () => {
      const spawned = mockProcesses({
        error: processFailure(1),
        stderr: `pg_restore: error: could not connect: password "${CONNECTION.password}" rejected\n`,
      });

      const failure = service.restore(RESTORE);

      await expect(failure).rejects.toThrow(PostgresClientError);
      await expect(failure).rejects.toThrow(
        'pg_restore failed with exit code 1: pg_restore: error: could not connect: password "****" rejected',
      );

      const list = spawned[0]?.args
        .find((argument) => argument.startsWith("--use-list="))
        ?.slice("--use-list=".length);

      expect(list).toBeDefined();
      expect(fs.existsSync(list ?? "")).toBe(false);
    });
  });

  describe("listTables", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("reports a driver failure with no password in it", async () => {
      expect.hasAssertions();

      vi.spyOn(DataSource.prototype, "initialize").mockRejectedValue(
        new Error(`login failed for ${CONNECTION.password}`),
      );
      const { instance } = await buildTestingModule(
        PostgresqlUtilitiesService,
        { providers: PROVIDERS },
      );

      const failure = await instance
        .listTables({ connection: CONNECTION, schema: "fixture" })
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(PostgresListTablesError);
      expect(String(failure)).not.toContain(CONNECTION.password);
    });

    it("reports a rejection that is not an error", async () => {
      expect.hasAssertions();

      vi.spyOn(DataSource.prototype, "initialize").mockRejectedValue("refused");
      const { instance } = await buildTestingModule(
        PostgresqlUtilitiesService,
        { providers: PROVIDERS },
      );

      await expect(
        instance.listTables({ connection: CONNECTION, schema: "fixture" }),
      ).rejects.toThrow(/refused/u);
    });
  });

  describe("truncatePostgresTables", () => {
    it("empties every table in one TRUNCATE, quoted and without CASCADE", async () => {
      const { query, statements } = fakeQuery();

      await service.truncatePostgresTables(query, [
        "fixture.widgets",
        "fixture.parts",
      ]);

      expect(statements).toStrictEqual([
        {
          parameters: [],
          sql: 'TRUNCATE TABLE "fixture"."widgets", "fixture"."parts"',
        },
      ]);
    });

    it("names the unselected tables that reference a selected one", async () => {
      const { query, statements } = fakeQuery((sql) => {
        if (sql.startsWith("TRUNCATE")) throw featureNotSupported();
        return [{ table: "archive.refs" }, { table: "fixture.notes" }];
      });

      const truncating = service.truncatePostgresTables(query, [
        "archive.notes",
      ]);

      await expect(truncating).rejects.toThrow(PostgresReferencedTablesError);
      await expect(truncating).rejects.toMatchObject({
        referencing: ["archive.refs", "fixture.notes"],
      });
      expect(statements[1]?.sql).toContain("pg_constraint");
      expect(statements[1]?.parameters).toStrictEqual([['"archive"."notes"']]);
    });

    it("rethrows a refusal the catalog cannot explain", async () => {
      const refusal = featureNotSupported();
      const { query } = fakeQuery((sql) => {
        if (sql.startsWith("TRUNCATE")) throw refusal;
        return [];
      });

      await expect(
        service.truncatePostgresTables(query, ["archive.notes"]),
      ).rejects.toBe(refusal);
    });

    it.each([
      [
        "a query error with another code",
        Object.assign(new Error("no such table"), { code: "42P01" }),
      ],
      ["an error without a code", new Error("connection lost")],
      [
        "an error with a numeric code",
        Object.assign(new Error("connection lost"), { code: 57 }),
      ],
    ])("rethrows %s without asking the catalog", async (_case, failure) => {
      const { query, statements } = fakeQuery(() => {
        throw failure;
      });

      await expect(
        service.truncatePostgresTables(query, ["archive.notes"]),
      ).rejects.toBe(failure);
      expect(statements).toHaveLength(1);
    });
  });
});
