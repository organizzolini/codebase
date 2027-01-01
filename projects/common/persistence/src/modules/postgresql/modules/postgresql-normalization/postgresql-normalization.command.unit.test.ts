import fs from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../testing/command-line-runner";
import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { PostgresqlNormalizationReportService } from "./modules/postgresql-normalization-report/postgresql-normalization-report.service";
import { PostgresqlNormalizationSourcesService } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.service";
import { PostgresqlNormalizationCommand } from "./postgresql-normalization.command";
import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

import type { PostgresNormalizationSources } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.types";
import type { DataSource } from "typeorm";
import type { MockInstance } from "vitest";

const MOCKS = [
  PostgresqlNormalizationReportService,
  PostgresqlNormalizationService,
  PostgresqlNormalizationSourcesService,
];

const SOURCE_URI = "postgresql://user:secret@localhost:1/fixture";

const SOURCE = ["--source-uri", SOURCE_URI];

/** Runs the command with `argv`. */
const runNormalization = async (
  ...argv: readonly string[]
): ReturnType<typeof runCliCommandLine> =>
  runCliCommandLine({ argv: ["postgresql-normalization", ...argv] });

describe(PostgresqlNormalizationCommand, () => {
  let analyze: MockInstance<PostgresqlNormalizationService["analyze"]>;
  let initialize: MockInstance<() => Promise<unknown>>;

  beforeEach(() => {
    const { dataSource } = PostgresqlCredentialsService.prototype;
    initialize = vi.fn<() => Promise<unknown>>();
    vi.spyOn(
      PostgresqlCredentialsService.prototype,
      "dataSource",
    ).mockImplementation((connection) =>
      Object.assign(dataSource(connection), {
        destroy: vi.fn<() => Promise<void>>(),
        initialize,
      }),
    );
    analyze = vi
      .spyOn(PostgresqlNormalizationService.prototype, "analyze")
      .mockResolvedValue({ examples: [], skipped: [], tables: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationCommand,
      { mocks: MOCKS },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlNormalizationCommand, { mocks: MOCKS });
  });

  it("reads everything with the default limits, and prints the report alone", async () => {
    const { exitCode, logs, stderr, stdout } = await runNormalization(
      ...SOURCE,
    );

    expect({ exitCode, logs, stderr, stdout }).toStrictEqual({
      exitCode: 0,
      logs: [],
      stderr: "",
      stdout: "No tables were read.\n",
    });
    expect(analyze.mock.lastCall?.[1]).toStrictEqual({
      examples: false,
      maximumRows: 1_000_000,
      minimumSupport: 2,
      schemaOnly: false,
    });
  });

  it("passes every option on", async () => {
    await runNormalization(
      ...SOURCE,
      "--schema=sample",
      "--schema=other",
      "--table=sample.a",
      "--table=sample.b",
      "--maximum-rows=500",
      "--minimum-support=1.5",
      "--examples",
    );

    expect(analyze.mock.lastCall?.[1]).toStrictEqual({
      examples: true,
      maximumRows: 500,
      minimumSupport: 1.5,
      schemaOnly: false,
      schemas: ["sample", "other"],
      tables: ["sample.a", "sample.b"],
    });

    await runNormalization(...SOURCE, "--schema-only");

    expect(analyze.mock.lastCall?.[1]).toMatchObject({ schemaOnly: true });
  });

  it.each([
    [[], "pass one of --source-uri"],
    [[...SOURCE, "--project", "fixture"], "pass one of --source-uri"],
    [["--project", "Fixture-db"], "--project must be the name"],
    [[...SOURCE, "--seed-command", "true"], "need --project"],
    [[...SOURCE, "--extension", "vector"], "need --project"],
    [
      ["--project", "fixture", "--examples"],
      "--project has none without --environment or --seed-command",
    ],
    [[...SOURCE, "--environment", "production"], "need --project"],
    [
      ["--project", "fixture", "--environment", "local"],
      "--environment must be production or staging",
    ],
    [
      ["--project=fixture", "--environment=staging", "--seed-command=true"],
      "pass one of --environment",
    ],
    [["--source-uri", "mysql://user@host/fixture"], "--source-uri must start"],
    [[...SOURCE, "--maximum-rows", "0"], "--maximum-rows must be"],
    [[...SOURCE, "--maximum-rows", "1.5"], "--maximum-rows must be"],
    [[...SOURCE, "--maximum-rows", "many"], "--maximum-rows must be"],
    [[...SOURCE, "--minimum-support", "0.9"], "--minimum-support must be"],
    [[...SOURCE, "--minimum-support", "some"], "--minimum-support must be"],
    [
      [...SOURCE, "--schema", "sample.v2"],
      "--schema cannot be sample.v2: a dot parts a schema from its table",
    ],
    [[...SOURCE, "--examples", "--schema-only"], "--schema-only reads none"],
  ])("refuses %j before connecting", async (argv, message) => {
    const { exitCode, stderr } = await runNormalization(...argv);

    expect(exitCode).toBe(1);
    expect(stderr).toContain(message);
    expect(stderr).not.toContain("secret");
    expect(initialize).not.toHaveBeenCalled();
  });

  it("reads a project's own schema unless told otherwise", async () => {
    const open = vi
      .spyOn(PostgresqlNormalizationSourcesService.prototype, "open")
      .mockResolvedValue(createMock<PostgresNormalizationSources>());

    await runNormalization(
      "--project=fixture",
      "--extension=vector",
      "--extension=hstore",
      "--seed-command=load --all",
      "--schema-only",
    );

    expect(open).toHaveBeenLastCalledWith({
      extensions: ["vector", "hstore"],
      project: "fixture",
      schemaOnly: true,
      seedCommand: "load --all",
    });
    expect(analyze.mock.lastCall?.[1]).toMatchObject({ schemas: ["fixture"] });

    await runNormalization(
      "--project=fixture",
      "--environment=staging",
      "--examples",
    );

    expect(open).toHaveBeenLastCalledWith({
      environment: "staging",
      extensions: [],
      project: "fixture",
      schemaOnly: false,
    });
    expect(analyze.mock.lastCall?.[1]).toMatchObject({ examples: true });

    await runNormalization("--project=fixture", "--schema=other");

    expect(open).toHaveBeenLastCalledWith({
      extensions: [],
      project: "fixture",
      schemaOnly: false,
    });
    expect(analyze.mock.lastCall?.[1]).toMatchObject({ schemas: ["other"] });
  });

  it.each(["--output-json", "--output-markdown"])(
    "refuses a path that %s cannot write before connecting",
    async (flag) => {
      expect.hasAssertions();

      const directory = createTemporaryDirectory("fixture-normalization");
      const file = path.join(directory, "taken");
      fs.writeFileSync(file, "");

      for (const target of [
        directory,
        path.join(directory, "missing", "report"),
        path.join(file, "report"),
      ]) {
        const { exitCode, stderr } = await runNormalization(
          ...SOURCE,
          `${flag}=${target}`,
        );

        expect(exitCode).toBe(1);
        expect(stderr).toBe(
          `${flag} cannot write ${target}: name a file in a folder that exists and can be written\n`,
        );
      }

      expect(initialize).not.toHaveBeenCalled();
    },
  );

  it("masks the password when disconnecting fails", async () => {
    const { dataSource } = PostgresqlCredentialsService.prototype;
    vi.mocked(dataSource).mockReturnValue(
      createMock<DataSource>({
        destroy: vi
          .fn<() => Promise<void>>()
          .mockRejectedValue(new Error("lost secret")),
        isInitialized: true,
      }),
    );

    const { exitCode, stderr } = await runNormalization(...SOURCE);

    expect(exitCode).toBe(1);
    expect(stderr).toBe("lost ****\n");
  });

  it("prints examples after the report, and none to a file", async () => {
    analyze.mockResolvedValue({
      examples: ["- private"],
      skipped: [],
      tables: [],
    });
    const directory = createTemporaryDirectory("fixture-normalization");
    const json = path.join(directory, "normalization.json");
    const markdown = path.join(directory, "normalization.md");

    const { stderr, stdout } = await runNormalization(
      ...SOURCE,
      "--examples",
      `--output-json=${json}`,
      `--output-markdown=${markdown}`,
    );

    expect(stdout).toBe("No tables were read.\n\nExamples\n- private\n");
    expect(stderr).toBe(`📝 Wrote ${json}\n📝 Wrote ${markdown}\n`);
    expect(fs.readFileSync(json, "utf8")).toBe(
      '{\n  "skipped": [],\n  "tables": []\n}\n',
    );
    expect(fs.readFileSync(markdown, "utf8")).not.toContain("private");
  });

  it("says when there is nothing to show an example of", async () => {
    const { stdout } = await runNormalization(...SOURCE, "--examples");

    expect(stdout).toContain("\nNo near dependency to show rows of.\n");
  });
});
