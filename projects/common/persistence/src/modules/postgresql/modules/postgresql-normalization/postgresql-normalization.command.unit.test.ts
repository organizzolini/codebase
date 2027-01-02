import fs from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../testing/command-line-runner";
import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { POSTGRES_NORMALIZATION_LATE_REASON } from "./modules/postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationRecordService } from "./modules/postgresql-normalization-report/modules/postgresql-normalization-record/postgresql-normalization-record.service";
import { PostgresqlNormalizationReportService } from "./modules/postgresql-normalization-report/postgresql-normalization-report.service";
import { PostgresqlNormalizationSourcesService } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.service";
import { PostgresqlNormalizationCommand } from "./postgresql-normalization.command";
import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

import type { PostgresNormalizationSources } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.types";
import type { PostgresNormalizationFinding } from "./postgresql-normalization.types";
import type { DataSource } from "typeorm";
import type { MockInstance } from "vitest";

const MOCKS = [
  PostgresqlNormalizationRecordService,
  PostgresqlNormalizationReportService,
  PostgresqlNormalizationService,
  PostgresqlNormalizationSourcesService,
];

const SOURCE_URI = "postgresql://user:secret@localhost:1/fixture";

const COLUMNS = ["city", "id", "region", "street", "zip"];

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
      .mockResolvedValue({
        catalog: { skipped: [], tables: [] },
        examples: [],
        refuted: [],
        skipped: [],
        tables: [],
      });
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
    [
      [...SOURCE, "--check", "--write", "--output-json=a.json"],
      "pass one of --check",
    ],
    [[...SOURCE, "--check"], "--check and --write need --output-json"],
    [[...SOURCE, "--write"], "--check and --write need --output-json"],
    [
      [...SOURCE, "--check", "--output-json=a.json", "--table=widgets"],
      "--table leaves tables out",
    ],
    [
      [...SOURCE, "--write", "--output-json=a.json", "--table=widgets"],
      "--table leaves tables out",
    ],
    [
      [...SOURCE, "--output-json=a.json", "--output-comparison=b.md"],
      "--output-comparison needs --check",
    ],
    [
      [
        ...SOURCE,
        "--check",
        "--output-json=a.json",
        "--output-comparison=./a.json",
      ],
      "--check changes no recorded file",
    ],
    [
      [
        ...SOURCE,
        "--check",
        "--output-json=a.json",
        "--output-markdown=a.md",
        "--output-comparison=b/../a.md",
      ],
      "--check changes no recorded file",
    ],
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

  it("refuses a path that --output-comparison cannot write before connecting", async () => {
    const target = path.join(
      createTemporaryDirectory("fixture-normalization"),
      "missing",
      "comparison.md",
    );

    const { exitCode, stderr } = await runNormalization(
      ...SOURCE,
      "--check",
      "--output-json=a.json",
      `--output-comparison=${target}`,
    );

    expect(exitCode).toBe(1);
    expect(stderr).toContain(`--output-comparison cannot write ${target}`);
    expect(initialize).not.toHaveBeenCalled();
  });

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
      catalog: { skipped: [], tables: [] },
      examples: ["- private"],
      refuted: [],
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

  describe("with a recorded report", () => {
    /** A dependency found in `shop.addresses`. */
    const find = (
      determinant: string,
      grade: PostgresNormalizationFinding["grade"] = "observed",
      redundantCells = 270,
    ): PostgresNormalizationFinding => ({
      candidate: {
        breaks: "3NF/BCNF",
        dependents: ["city"],
        determinant: [determinant],
        kind: "dependency",
        table: "shop.addresses",
      },
      grade,
      ...(grade === "suspected" ? {} : { redundantCells }),
    });

    /** Makes the next run find these, and refute others. */
    const answer = (
      findings: PostgresNormalizationFinding[],
      late: string[] = [],
      refuted: PostgresNormalizationFinding[] = [],
    ): void => {
      analyze.mockResolvedValue({
        catalog: {
          skipped: [],
          tables: [
            {
              columns: COLUMNS.map((name) => ({
                generated: false,
                name,
                nullable: true,
                type: "text",
              })),
              estimatedRows: 240,
              foreignKeys: [],
              name: "shop.addresses",
              uniqueKeys: [["id"]],
            },
          ],
        },
        examples: ["- private"],
        refuted: refuted.map(({ candidate }) => ({
          candidate,
          sampled: false,
        })),
        skipped:
          late.length === 0
            ? []
            : [
                {
                  columns: late,
                  reason: POSTGRES_NORMALIZATION_LATE_REASON,
                  table: "shop.addresses",
                },
              ],
        tables: [
          {
            cells: 1200,
            columns: COLUMNS,
            findings,
            name: "shop.addresses",
            normalForm: "2NF",
            redundantCells: 270,
          },
        ],
      });
    };

    /** Files in a folder of their own, and runs naming them. */
    const useFiles = (): {
      comparison: string;
      json: string;
      markdown: string;
      read: () => Record<string, string>;
      run: (...argv: string[]) => ReturnType<typeof runCliCommandLine>;
    } => {
      const directory = createTemporaryDirectory("fixture-normalization");
      const comparison = path.join(directory, "comparison.md");
      const json = path.join(directory, "normalization.json");
      const markdown = path.join(directory, "normalization.md");

      return {
        comparison,
        json,
        markdown,
        read: () =>
          Object.fromEntries(
            fs
              .readdirSync(directory)
              .map((name) => [
                name,
                fs.readFileSync(path.join(directory, name), "utf8"),
              ]),
          ),
        run: async (...argv) =>
          runNormalization(
            ...SOURCE,
            `--output-json=${json}`,
            `--output-markdown=${markdown}`,
            ...argv,
          ),
      };
    };

    it("prints what is new and gone after the report, succeeds, and changes no recorded file", async () => {
      const { comparison, read, run } = useFiles();
      answer([find("zip"), find("region"), find("street", "suspected")]);
      await run("--write");
      const recorded = read();
      answer(
        [find("zip", "near"), find("street", "observed", 12_345)],
        [],
        [find("region")],
      );

      const { exitCode, stderr, stdout } = await run(
        "--check",
        "--examples",
        `--output-comparison=${comparison}`,
      );
      const { "comparison.md": section, ...after } = read();

      expect(exitCode).toBe(0);
      expect(after).toStrictEqual(recorded);
      expect(stderr).toBe(`📝 Wrote ${comparison}\n`);
      expect(section).toMatch(
        /^## Repeated facts\n[^]*\n### New\n[^]*`city` follows from `street`[^]*12,000 times[^]*\n### Gone\n[^]*`city` follows from `region`/u,
      );
      expect(section).not.toContain("zip");
      expect(section).not.toContain("private");
      expect(stdout).toMatch(/^`shop\.addresses`: /u);
      expect(stdout.endsWith(`\n${String(section)}`)).toBe(true);
    });

    it("says when nothing differs, and leaves the section empty", async () => {
      const { comparison, read, run } = useFiles();
      answer([find("zip")]);
      await run("--write");

      const { exitCode, stdout } = await run(
        "--check",
        `--output-comparison=${comparison}`,
      );

      expect(exitCode).toBe(0);
      expect(stdout).toContain(
        "\nNothing is new or gone since the recorded report.\n",
      );
      expect(read()["comparison.md"]).toBe("");
    });

    it("takes every finding for new without a recorded report, and records none", async () => {
      const { json, read, run } = useFiles();
      answer([find("zip"), find("street", "suspected")]);

      const { exitCode, stderr, stdout } = await run("--check");

      expect(exitCode).toBe(0);
      expect(stderr).toBe(
        `🔍 No report is recorded in ${json} yet, so every finding is new\n`,
      );
      expect(stdout).toMatch(
        /### New\n[^]*`city` follows from `zip`[^]*`city` may follow from `street`/u,
      );
      expect(stdout).not.toContain("### Gone");
      expect(read()).toStrictEqual({});
    });

    it("names the project in the heading", async () => {
      const { json } = useFiles();
      vi.spyOn(
        PostgresqlNormalizationSourcesService.prototype,
        "open",
      ).mockResolvedValue(createMock<PostgresNormalizationSources>());
      answer([find("zip")]);

      const { stdout } = await runNormalization(
        "--project=fixture",
        "--check",
        `--output-json=${json}`,
      );

      expect(stdout).toContain("## Repeated facts in fixture\n");
    });

    it.each(["{", '{"tables": []}', "<<<<<<< HEAD"])(
      "refuses to check against %j, naming the file, before connecting",
      async (contents) => {
        const { json, read, run } = useFiles();
        fs.writeFileSync(json, contents);

        const { exitCode, stderr } = await run("--check");

        expect(exitCode).toBe(1);
        expect(stderr).toBe(
          `--check cannot read ${json}: it holds no report of this command. Record it anew with --write\n`,
        );
        expect(initialize).not.toHaveBeenCalled();
        expect(read()).toStrictEqual({ "normalization.json": contents });
      },
    );

    it("refuses to check against a folder", async () => {
      const directory = createTemporaryDirectory("fixture-normalization");

      const { exitCode, stderr } = await runNormalization(
        ...SOURCE,
        "--check",
        `--output-json=${directory}`,
      );

      expect(exitCode).toBe(1);
      expect(stderr).toContain(`--check cannot read ${directory}: `);
    });

    it("records anew over a file it cannot read", async () => {
      const { json, markdown, read, run } = useFiles();
      fs.writeFileSync(json, "{");
      answer([find("zip")]);

      const { exitCode, stderr } = await run("--write");

      expect(exitCode).toBe(0);
      expect(stderr).toBe(`📝 Wrote ${json}\n📝 Wrote ${markdown}\n`);
      expect(read()["normalization.json"]).toContain('"zip"');
    });

    it("touches neither file when it writes the same, whatever ran out of time", async () => {
      const { json, markdown, read, run } = useFiles();
      answer([find("zip")], ["region"]);
      await run("--write");
      const recorded = read();
      const past = new Date(0);
      fs.utimesSync(json, past, past);
      fs.utimesSync(markdown, past, past);
      answer([find("zip", "observed", 271)], ["street"]);

      const { stderr } = await run("--write");

      expect(stderr).toBe(
        `📝 ${json} is up to date\n📝 ${markdown} is up to date\n`,
      );
      expect(read()).toStrictEqual(recorded);
      expect(
        [json, markdown].map((file) => fs.statSync(file).mtimeMs),
      ).toStrictEqual([0, 0]);
    });

    it("keeps what a slower run did not reach, in both files, which a second one leaves alone", async () => {
      const { json, markdown, read, run } = useFiles();
      answer([find("zip"), find("street")]);
      await run("--write");
      answer([find("zip")], ["street"]);

      await run("--write");
      const recorded = read();

      expect(recorded["normalization.json"]).toContain('"street"');
      expect(recorded["normalization.md"]).toContain("  - `street`\n");

      const { stderr } = await run("--write");

      expect(stderr).toBe(
        `📝 ${json} is up to date\n📝 ${markdown} is up to date\n`,
      );
      expect(read()).toStrictEqual(recorded);
    });

    it("brings back a file that is missing beside one up to date", async () => {
      const { json, markdown, read, run } = useFiles();
      answer([find("zip")]);
      await run("--write");
      const recorded = read();
      fs.rmSync(markdown);

      const { stderr } = await run("--write");

      expect(stderr).toBe(`📝 ${json} is up to date\n📝 Wrote ${markdown}\n`);
      expect(read()).toStrictEqual(recorded);
    });
  });
});
