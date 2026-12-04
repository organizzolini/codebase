import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createTemporaryDirectory, processFailure } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../testing/command-line-runner";
import { mockProcesses } from "../../../testing/mocks";
import { PostgresqlCredentialsService } from "../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlDumpService } from "../postgresql-utilities/modules/postgresql-dump/postgresql-dump.service";
import { PostgresqlTablesService } from "../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlUtilitiesService } from "../postgresql-utilities/postgresql-utilities.service";

import { PostgresqlExportCommand } from "./postgresql-export.command";

import type { SpawnedProcess } from "../../../testing/mocks";
import type * as PostgresMocks from "../../../testing/mocks";

vi.mock("node:child_process", async (importOriginal) => {
  const { mockPostgresChildProcess } = await vi.importActual<
    typeof PostgresMocks
  >("../../../testing/mocks");

  return mockPostgresChildProcess(await importOriginal());
});

/** Where successful exports write, so none lands in the working directory. */
let dumpDirectory = "";
const dump = (): string => path.join(dumpDirectory, "fixture.dump");

/** The temporary file pg_dump writes beside `DUMP` before it is renamed. */
const PARTIAL_PATTERN = /^--file=.*fixture\.dump\.[\w-]+\.partial$/u;

const PASSWORD = "hunter2-secret";
const SOURCE_URI = `postgresql://fixture_username:${PASSWORD}@database.example.com:6543/fixture_development`;

/** The processes that dumped, leaving out the version check before them. */
function dumpsOf(spawned: readonly SpawnedProcess[]): SpawnedProcess[] {
  return spawned.filter(({ args }) => args[0] !== "--version");
}

/**
 * Runs `postgresql-export` with `argv` through the real nest-commander runner, with
 * unqualified `--table` names resolving in the `fixture` schema.
 */
async function runExport(
  argv: readonly string[],
): ReturnType<typeof runCliCommandLine> {
  return runCliCommandLine({
    argv: ["postgresql-export", "--schema", "fixture", ...argv],
  });
}

describe(PostgresqlExportCommand, () => {
  beforeEach(() => {
    dumpDirectory = createTemporaryDirectory("export-unit-dump");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlExportCommand, {
      mocks: [PostgresqlUtilitiesService],
      providers: [
        PostgresqlCredentialsService,
        PostgresqlDumpService,
        PostgresqlTablesService,
      ],
    });

    expect(instance).toBeInstanceOf(PostgresqlExportCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlExportCommand, {
      mocks: [PostgresqlUtilitiesService],
      providers: [
        PostgresqlCredentialsService,
        PostgresqlDumpService,
        PostgresqlTablesService,
      ],
    });
  });

  describe("fails fast, before any process starts", () => {
    it.each([
      [
        "no --source-uri",
        ["--table", "widgets", "--data", "--file", "fixture.dump"],
        "--source-uri is required",
      ],
      [
        "an unusable --source-uri",
        [
          "--source-uri",
          `mysql://root:${PASSWORD}@localhost/fixture`,
          "--table",
          "widgets",
          "--data",
          "--file",
          "fixture.dump",
        ],
        "--source-uri must start with postgresql://",
      ],
      [
        "no --table",
        ["--source-uri", SOURCE_URI, "--data", "--file", "fixture.dump"],
        "--table is required: name each table to export, e.g. --table <schema>.<table>, or --schema <schema> --table <table>",
      ],
      [
        "neither --data nor --ddl",
        ["--source-uri", SOURCE_URI, "--table", "widgets", "--file", "x.dump"],
        "--data and/or --ddl is required",
      ],
      [
        "no --file",
        ["--source-uri", SOURCE_URI, "--table", "widgets", "--ddl"],
        "--file is required",
      ],
    ])("with %s", async (_case, argv, message) => {
      const spawned = mockProcesses();

      const result = await runExport(argv);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(message);
      expect(result.stderr).not.toContain(PASSWORD);
      expect(spawned).toStrictEqual([]);
    });
  });

  it("dumps the selected tables, resolving unqualified names in --schema", async () => {
    const spawned = mockProcesses();

    const result = await runExport([
      "--source-uri",
      SOURCE_URI,
      "--table",
      "widgets",
      "--table",
      "archive.parts",
      "--data",
      "--file",
      dump(),
    ]);

    expect(result.exitCode).toBe(0);
    expect(dumpsOf(spawned)).toStrictEqual([
      expect.objectContaining({
        args: [
          "--format=custom",
          expect.stringMatching(PARTIAL_PATTERN),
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

  it.each([
    [["--ddl"], ["--schema-only"]],
    [["--data", "--ddl"], []],
  ])("maps %o to the pg_dump flags %o", async (contentFlags, dumpFlags) => {
    const spawned = mockProcesses();

    await runExport([
      "--source-uri",
      SOURCE_URI,
      "--table",
      "widgets",
      ...contentFlags,
      "--file",
      dump(),
    ]);

    expect(dumpsOf(spawned)[0]?.args.slice(4, -1)).toStrictEqual(dumpFlags);
  });

  it("uses a schema-qualified name as written, outside --schema", async () => {
    const spawned = mockProcesses();

    await runExport([
      "--source-uri",
      SOURCE_URI,
      "--table",
      "sample.widgets",
      "--ddl",
      "--file",
      dump(),
    ]);

    expect(dumpsOf(spawned)[0]?.args).toContain("--table=sample.widgets");
  });

  it("keeps the password out of the arguments and masks it in every log line", async () => {
    const spawned = mockProcesses();

    const result = await runExport([
      "--source-uri",
      SOURCE_URI,
      "--table",
      "widgets",
      "--data",
      "--ddl",
      "--file",
      dump(),
    ]);

    expect(dumpsOf(spawned)[0]?.args.join(" ")).not.toContain(PASSWORD);
    expect(dumpsOf(spawned)[0]?.environment).toMatchObject({
      PGPASSWORD: PASSWORD,
    });
    expect(result.logs.join("\n")).not.toContain(PASSWORD);
    expect(result.logs).toContainEqual(
      expect.stringContaining(
        "postgresql://fixture_username:****@database.example.com:6543/fixture_development",
      ),
    );
    expect(result.logs).toContainEqual(
      expect.stringContaining("Exported 1 table (data and DDL)"),
    );
  });

  describe("checks pg_dump's version before any database work", () => {
    const argv = (): string[] => [
      "--source-uri",
      SOURCE_URI,
      "--table",
      "widgets",
      "--data",
      "--file",
      dump(),
    ];

    it("asks pg_dump for its version first, then dumps", async () => {
      const spawned = mockProcesses();

      await runExport(argv());

      expect(spawned.map(({ args }) => args[0])).toStrictEqual([
        "--version",
        "--format=custom",
      ]);
    });

    it.each([
      [
        "a missing binary",
        { error: processFailure("ENOENT", "spawn pg_dump ENOENT") },
        "pg_dump was not found on your PATH",
      ],
      [
        "a wrong major version",
        { stdout: "pg_dump (PostgreSQL) 16.4\n" },
        "pg_dump is major version 16, but 18 is required",
      ],
    ])("stops at %s without dumping", async (_case, version, message) => {
      const spawned = mockProcesses({ version });

      const result = await runExport(argv());

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(message);
      expect(result.stderr).toContain("scripts/local/software/database.sh");
      expect(spawned.map(({ args }) => args)).toStrictEqual([["--version"]]);
    });
  });

  describe("refuses to overwrite an existing --file", () => {
    let directory: string;
    let file: string;

    const argv = (): string[] => [
      "--source-uri",
      SOURCE_URI,
      "--table",
      "widgets",
      "--data",
      "--file",
      file,
    ];

    beforeEach(() => {
      directory = createTemporaryDirectory("export-unit");
      file = path.join(directory, "fixture.dump");
    });

    it("exits non-zero naming the file and --overwrite, starting no process and leaving the file unchanged", async () => {
      fs.writeFileSync(file, "precious");
      const spawned = mockProcesses();

      const result = await runExport(argv());

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(file);
      expect(result.stderr).toContain("--overwrite");
      expect(result.stderr).not.toContain(PASSWORD);
      expect(spawned).toStrictEqual([]);
      expect(fs.readFileSync(file, "utf8")).toBe("precious");
    });

    it("dumps over the existing file when --overwrite is passed", async () => {
      fs.writeFileSync(file, "precious");
      const spawned = mockProcesses();

      const result = await runExport([...argv(), "--overwrite"]);

      expect(result.exitCode).toBe(0);
      expect(dumpsOf(spawned)).toStrictEqual([
        expect.objectContaining({
          args: expect.arrayContaining([
            expect.stringContaining(`--file=${file}.`),
          ]) as unknown,
        }),
      ]);
    });

    it("dumps when the file does not exist yet, with or without --overwrite", async () => {
      mockProcesses();

      const plain = await runExport(argv());
      const forced = await runExport([...argv(), "--overwrite"]);

      expect([plain.exitCode, forced.exitCode]).toStrictEqual([0, 0]);
    });

    it("keeps the previous file's bytes and leaves no temporary file when a --overwrite dump fails", async () => {
      fs.writeFileSync(file, "precious");
      mockProcesses({ error: processFailure(1), stderr: "pg_dump: error\n" });

      const result = await runExport([...argv(), "--overwrite"]);

      expect(result.exitCode).toBe(1);
      expect(fs.readFileSync(file, "utf8")).toBe("precious");
      expect(fs.readdirSync(directory)).toStrictEqual(["fixture.dump"]);
    });

    it("replaces the previous file with the dump and leaves no temporary file on success", async () => {
      fs.writeFileSync(file, "precious");
      mockProcesses();

      const result = await runExport([...argv(), "--overwrite"]);

      expect(result.exitCode).toBe(0);
      expect(fs.readFileSync(file, "utf8")).toBe("dump");
      expect(fs.readdirSync(directory)).toStrictEqual(["fixture.dump"]);
    });

    it("surfaces an error that is not pg_dump's unchanged, leaving no temporary file", async () => {
      fs.mkdirSync(path.join(file, "occupied"), { recursive: true });
      mockProcesses();

      const result = await runExport([...argv(), "--overwrite"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).not.toContain("pg_dump failed");
      expect(fs.readdirSync(directory)).toStrictEqual(["fixture.dump"]);
    });
  });
});
