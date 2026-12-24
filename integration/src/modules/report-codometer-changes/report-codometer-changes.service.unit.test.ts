import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, GithubService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { createTemporaryDirectory, failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptLines, TEMPORARY_ROOT } from "../../../testing/mocks";

import { CHANGES_CLI } from "./report-codometer-changes.constants";
import { ReportCodometerChangesService } from "./report-codometer-changes.service";

import type { ReportCodometerChangesOutcome } from "./report-codometer-changes.types";
import type { ExecutionOptions, ExecutionResult } from "@codebase/processes";

const LIST =
  'gh api repos/owner/repository/actions/artifacts?name=codometer-reports-main&per_page=30 --jq=[.artifacts[] | select(.expired == false and .workflow_run.head_branch == "main")][0].workflow_run.id';
const DOWNLOAD =
  "gh run download 4242 --name=codometer-reports-main --dir=codometer-baseline";
const VIEW = "gh pr view 7 --json=body --jq=.body";
const RUN = "https://github.test/owner/repository/actions/runs/4242";
const START = "<!-- codometer-changes:start -->";
const END = "<!-- codometer-changes:end -->";
const CHANGES = `${START}\nnew\n${END}`;

describe(ReportCodometerChangesService, () => {
  const moduleOptions = {
    mocks: [ConfigService, ExecutionService, GithubService],
  };

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      ReportCodometerChangesService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ReportCodometerChangesService);
  });

  /** Reports over the scripted fake, standing in for the `codometer changes` run. */
  const report = async (
    script: Record<string, Partial<ExecutionResult>>,
    {
      environment = {},
      latest,
      measured = {},
    }: {
      environment?: Record<string, string | undefined>;
      /** What reading the description answers once measuring is done. */
      latest?: Partial<ExecutionResult>;
      measured?: Partial<ExecutionResult>;
    } = {},
  ): Promise<{
    bodyFile: string;
    fake: Awaited<ReturnType<typeof buildProcessesTestingModule>>["fake"];
    measure: { command: readonly string[]; options: ExecutionOptions }[];
    outcome: ReportCodometerChangesOutcome;
  }> => {
    const temporary = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    const bodyFile = path.join(temporary, ".pull-request-body.md");

    vi.spyOn(fs, "mkdtempSync").mockReturnValueOnce(temporary);

    const environmentWithDefaults: Record<string, string | undefined> = {
      GITHUB_REPOSITORY: "owner/repository",
      GITHUB_SERVER_URL: "https://github.test",
      PULL_REQUEST: "7",
      PULL_REQUEST_BASE: "main",
      RUNNER_TEMP: temporary,
      ...environment,
    };

    for (const [name, value] of Object.entries(environmentWithDefaults)) {
      vi.stubEnv(name, value);
    }

    const { fake, module } = await buildProcessesTestingModule(
      ReportCodometerChangesService,
      {
        providers: [{ provide: ConfigService, useValue: new ConfigService() }],
      },
    );
    const subject = await module.resolve(ReportCodometerChangesService);

    scriptLines(
      fake,
      Object.fromEntries(
        Object.entries(script).map(([line, result]) => [
          line.replace("<body>", bodyFile),
          result,
        ]),
      ),
    );

    const measure: { command: readonly string[]; options: ExecutionOptions }[] =
      [];
    const execution = module.get(ExecutionService);
    const execute = execution.execute.bind(execution);

    vi.spyOn(execution, "execute").mockImplementation((command, options) => {
      const result = execute(command, options);

      if (command[0] !== "node") {
        return result;
      }

      measure.push({ command, options: options ?? {} });
      fs.writeFileSync(bodyFile, `${CHANGES}\n`);

      if (latest !== undefined) {
        scriptLines(fake, { [VIEW]: latest });
      }

      return { ...result, ...measured };
    });

    return { bodyFile, fake, measure, outcome: subject.report() };
  };

  /** The arguments `codometer changes` is run with, for a `main` base. */
  const changesCommand = (
    bodyFile: string,
    maximumCharacters: number,
    baseline: string[] = [],
  ): string[] => [
    "node",
    "--import",
    "@swc-node/register/esm-register",
    CHANGES_CLI,
    "changes",
    "--config=configuration/ic-suite/codometer.config.ts",
    "--base=origin/main",
    "--head=HEAD",
    "--pull-request-url=https://github.test/owner/repository/pull/7",
    `--maximum-characters=${String(maximumCharacters)}`,
    ...baseline,
    `--markdown=${bodyFile}`,
  ];

  it.each([
    [
      "PULL_REQUEST",
      "❌ PULL_REQUEST is unset; name the pull request to report on",
    ],
    [
      "PULL_REQUEST_BASE",
      "❌ PULL_REQUEST_BASE is unset; name the branch the pull request targets",
    ],
  ])("fails when %s is unset", async (name, line) => {
    expect.hasAssertions();

    for (const value of ["", undefined]) {
      const { fake, outcome } = await report(
        {},
        { environment: { [name]: value } },
      );

      expect(outcome).toStrictEqual({ exitCode: 1, lines: [line] });
      expect(fake.commands).toStrictEqual([]);
    }
  });

  it("compares with the base and the baseline, and writes the body back", async () => {
    expect.hasAssertions();

    const { bodyFile, fake, measure, outcome } = await report({
      [DOWNLOAD]: succeeded(),
      [LIST]: succeeded("4242\n"),
      [VIEW]: succeeded("## Body\n"),
    });

    expect(outcome).toStrictEqual({
      exitCode: 0,
      lines: [`📥 Comparing against the codometer baseline of ${RUN}`],
    });
    expect(measure).toStrictEqual([
      {
        command: changesCommand(bodyFile, 65_536 - "## Body\n".length - 1000, [
          "--baseline=codometer-baseline",
          `--baseline-url=${RUN}`,
        ]),
        options: {
          env: {
            SWC_NODE_PROJECT:
              "projects/ic-suite/codometer/codometer-cli/configuration/tsconfig.json",
          },
          output: "inherit",
        },
      },
    ]);
    expect(fake.commands.at(-1)).toBe(`gh pr edit 7 --body-file=${bodyFile}`);
  });

  it("compares without a baseline when no run on main succeeded yet", async () => {
    expect.hasAssertions();

    const { bodyFile, measure, outcome } = await report({
      [LIST]: succeeded("\n"),
      [VIEW]: succeeded("body"),
    });

    expect(outcome).toStrictEqual({
      exitCode: 0,
      lines: ["ℹ️ No codometer baseline from main to compare against yet."],
    });
    expect(measure[0]?.command).toStrictEqual(
      changesCommand(bodyFile, 65_536 - "body".length - 1000),
    );
  });

  it("compares with whatever branch the pull request targets", async () => {
    expect.hasAssertions();

    const { measure } = await report(
      { [LIST]: succeeded(""), [VIEW]: succeeded("body") },
      { environment: { PULL_REQUEST_BASE: "feat/x-$(touch-me)" } },
    );

    expect(measure[0]?.command).toContain("--base=origin/feat/x-$(touch-me)");
  });

  it.each([
    {
      name: "counts the whole description when it has no section",
      outside: 40_000,
      stdout: "a".repeat(40_000),
    },
    {
      name: "leaves the section it replaces out of the count",
      outside: "Top\n\n".length + "\n\nFooter\n".length,
      stdout: `Top\n\n${START}\n${"o".repeat(50_000)}\n${END}\n\nFooter\n`,
    },
    {
      name: "asks for the least when nothing is left",
      outside: 65_535,
      stdout: "a".repeat(65_000),
    },
  ])("limits the section: $name", async ({ outside, stdout }) => {
    expect.hasAssertions();

    const { measure } = await report({
      [LIST]: succeeded(""),
      [VIEW]: succeeded(stdout),
    });

    expect(measure[0]?.command).toContain(
      `--maximum-characters=${String(Math.max(1, 65_536 - outside - 1000))}`,
    );
  });

  it.each([
    {
      expected: `## Body\n\n${CHANGES}\n`,
      stdout: "## Body\n",
    },
    {
      expected: `## Body\n\n${CHANGES}\n\nFooter\n`,
      stdout: `## Body\n\n${START}\nold\n${END}\n\nFooter\n`,
    },
  ])("replaces only its own section", async ({ expected, stdout }) => {
    expect.hasAssertions();

    const { bodyFile } = await report({
      [LIST]: succeeded(""),
      [VIEW]: succeeded(stdout),
    });

    expect(fs.readFileSync(bodyFile, "utf8")).toBe(expected);
  });

  it("keeps an edit made while it measured", async () => {
    expect.hasAssertions();

    const { bodyFile } = await report(
      { [LIST]: succeeded(""), [VIEW]: succeeded("## Body\n") },
      { latest: succeeded("## Edited while measuring\n") },
    );

    expect(fs.readFileSync(bodyFile, "utf8")).toBe(
      `## Edited while measuring\n\n${CHANGES}\n`,
    );
  });

  it("looks for the baseline with no repository named when the environment names none", async () => {
    expect.hasAssertions();

    const noRepository = LIST.replace("repos/owner/repository", "repos/");
    const { outcome } = await report(
      { [noRepository]: succeeded(""), [VIEW]: succeeded("body") },
      { environment: { GITHUB_REPOSITORY: undefined } },
    );

    expect(outcome.exitCode).toBe(0);
  });

  it.each([
    ["listing runs fails", { [LIST]: failed("api down") }],
    [
      "the download fails",
      { [DOWNLOAD]: failed("no artifact"), [LIST]: succeeded("4242") },
    ],
  ])("goes on without a baseline when %s", async (_name, script) => {
    expect.hasAssertions();

    const { measure, outcome } = await report({
      ...script,
      [VIEW]: succeeded("body"),
    });

    expect(outcome.exitCode).toBe(0);
    expect(outcome.lines[0]).toContain(
      "::warning::Reporting without a codometer baseline",
    );
    expect(measure[0]?.command.join(" ")).not.toContain("--baseline");
  });

  it("defaults the server to github.com", async () => {
    expect.hasAssertions();

    const { measure } = await report(
      {
        [DOWNLOAD]: succeeded(),
        [LIST]: succeeded("4242"),
        [VIEW]: succeeded("body"),
      },
      { environment: { GITHUB_SERVER_URL: undefined } },
    );

    expect(measure[0]?.command).toStrictEqual(
      expect.arrayContaining([
        "--baseline-url=https://github.com/owner/repository/actions/runs/4242",
        "--pull-request-url=https://github.com/owner/repository/pull/7",
      ]),
    );
  });

  it.each([
    {
      exitCode: 4,
      line: "❌ Reading the pull request failed: not found",
      options: {},
      script: { [VIEW]: failed("not found", 4) },
    },
    {
      exitCode: 3,
      line: "❌ Measuring the changes failed",
      options: { measured: { status: 3 } },
      script: { [VIEW]: succeeded("body") },
    },
    {
      exitCode: 6,
      line: "❌ Reading the pull request failed: gone",
      options: { latest: failed("gone", 6) },
      script: { [VIEW]: succeeded("body") },
    },
    {
      exitCode: 5,
      line: "❌ Editing the pull request failed: forbidden",
      options: {},
      script: {
        "gh pr edit 7 --body-file=<body>": failed("forbidden", 5),
        [VIEW]: succeeded("body"),
      },
    },
  ])(
    "names the step that failed: $line",
    async ({ exitCode, line, options, script }) => {
      expect.hasAssertions();

      const { fake, outcome } = await report(
        { ...script, [LIST]: succeeded("") },
        options,
      );

      expect(outcome.exitCode).toBe(exitCode);
      expect(outcome.lines.at(-1)).toBe(line);
      expect(
        fake.commands.filter((each) => each.startsWith("gh pr edit")),
      ).toHaveLength(line.includes("Editing") ? 1 : 0);
    },
  );

  it("runs the command the CLI's own `start` target runs", () => {
    expect.hasAssertions();

    const project = JSON.parse(
      fs.readFileSync(
        path.resolve(
          import.meta.dirname,
          "../../../../projects/ic-suite/codometer/codometer-cli/project.json",
        ),
        "utf8",
      ),
    ) as { targets: { start: { options: { command: string } } } };

    expect(project.targets.start.options.command).toBe(
      `node --import @swc-node/register/esm-register ${CHANGES_CLI}`,
    );
  });
});
