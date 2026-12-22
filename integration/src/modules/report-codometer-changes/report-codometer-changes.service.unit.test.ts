import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ExecutionService,
  GithubService,
  NxService,
} from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { createTemporaryDirectory, failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  recordOptions,
  scriptLines,
  TEMPORARY_ROOT,
} from "../../../testing/mocks";

import { ReportCodometerChangesService } from "./report-codometer-changes.service";

import type { ReportCodometerChangesOutcome } from "./report-codometer-changes.types";
import type { ExecutionOptions, ExecutionResult } from "@codebase/processes";

const LIST =
  'gh api repos/owner/repository/actions/artifacts?name=codometer-reports-main&per_page=30 --jq=[.artifacts[] | select(.expired == false and .workflow_run.head_branch == "main")][0].workflow_run.id';
const DOWNLOAD =
  "gh run download 4242 --name=codometer-reports-main --dir=codometer-baseline";
const MEASURE = "pnpm exec nx run codometer-cli:start -- changes";
const VIEW = "gh pr view 7 --json=body --jq=.body";
const CHANGES =
  "<!-- codometer-changes:start -->\nnew\n<!-- codometer-changes:end -->";

describe(ReportCodometerChangesService, () => {
  const moduleOptions = {
    mocks: [ConfigService, ExecutionService, GithubService, NxService],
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

  /** Reports over the scripted fake, with a pull request's environment. */
  const report = async (
    script: Record<string, Partial<ExecutionResult>>,
    measureStatus = 0,
    environment: Record<string, string | undefined> = {},
  ): Promise<{
    bodyFile: string;
    fake: Awaited<ReturnType<typeof buildProcessesTestingModule>>["fake"];
    options: Map<string, ExecutionOptions>;
    outcome: ReportCodometerChangesOutcome;
  }> => {
    const temporary = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    const bodyFile = path.join(temporary, ".pull-request-body.md");

    vi.spyOn(fs, "mkdtempSync").mockReturnValueOnce(temporary);

    const environmentWithDefaults: Record<string, string | undefined> = {
      GITHUB_REPOSITORY: "owner/repository",
      GITHUB_SERVER_URL: "https://github.test",
      PULL_REQUEST: "7",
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

    scriptLines(fake, {
      [`${MEASURE} --markdown=${bodyFile}`]: { status: measureStatus },
      ...Object.fromEntries(
        Object.entries(script).map(([line, result]) => [
          line.replace("<body>", bodyFile),
          result,
        ]),
      ),
    });

    const options = recordOptions(fake);
    const nx = module.get(NxService);
    const run = nx.run.bind(nx);

    vi.spyOn(nx, "run").mockImplementation((...call) => {
      fs.writeFileSync(bodyFile, CHANGES);

      return run(...call);
    });

    return { bodyFile, fake, options, outcome: subject.report() };
  };

  it("fails when the pull request is not named", async () => {
    expect.hasAssertions();

    const { fake, outcome } = await report({}, 0, { PULL_REQUEST: "" });

    expect(outcome).toStrictEqual({
      exitCode: 1,
      lines: ["❌ PULL_REQUEST is unset; name the pull request to report on"],
    });
    expect(fake.commands).toStrictEqual([]);
  });

  it("compares against the baseline and writes the body back", async () => {
    expect.hasAssertions();

    const { bodyFile, fake, options, outcome } = await report({
      [DOWNLOAD]: succeeded(),
      [LIST]: succeeded("4242\n"),
      [VIEW]: succeeded("## Body\n"),
    });

    expect(outcome).toStrictEqual({
      exitCode: 0,
      lines: [
        "📥 Comparing against the codometer baseline of https://github.test/owner/repository/actions/runs/4242",
      ],
    });

    const measure = `${MEASURE} --baseline=codometer-baseline --baseline-url=https://github.test/owner/repository/actions/runs/4242 --markdown=${bodyFile}`;

    expect(
      fake.commands.filter((line) => line.startsWith("pnpm ")),
    ).toStrictEqual([measure]);
    expect(options.get(measure)).toStrictEqual({ output: "inherit" });
    expect(options.get(VIEW)).toStrictEqual({});
    expect(fs.readFileSync(bodyFile, "utf8")).toContain("## Body\n");
    expect(fake.commands.at(-1)).toBe(`gh pr edit 7 --body-file=${bodyFile}`);
  });

  it.each([
    { expected: `## Body\n\n${CHANGES}\n`, stdout: "## Body\n" },
    {
      expected: `## Body\n\n${CHANGES}\n\nFooter\n`,
      stdout: `## Body\n\n${CHANGES.replace("new", "old")}\n\nFooter\n`,
    },
  ])(
    "reads the body only after measuring, and replaces only its own block",
    async ({ expected, stdout }) => {
      expect.hasAssertions();

      const { bodyFile, fake } = await report({
        [LIST]: succeeded(""),
        [VIEW]: succeeded(stdout),
      });

      expect(fs.readFileSync(bodyFile, "utf8")).toBe(expected);
      expect(
        fake.commands.findIndex((line) => line.startsWith(MEASURE)),
      ).toBeLessThan(fake.commands.indexOf(VIEW));
    },
  );

  it("reports without a baseline when no run on main succeeded yet", async () => {
    expect.hasAssertions();

    const { fake, outcome } = await report({
      [LIST]: succeeded("\n"),
      [VIEW]: succeeded("body"),
    });

    expect(outcome.exitCode).toBe(0);
    expect(outcome.lines).toStrictEqual([
      "ℹ️ No codometer baseline from main to compare against yet.",
    ]);
    expect(fake.commands.join("\n")).not.toContain(
      "--baseline=codometer-baseline",
    );
  });

  it("looks for the baseline with no repository named when the environment names none", async () => {
    expect.hasAssertions();

    const noRepository = LIST.replace("repos/owner/repository", "repos/");
    const { outcome } = await report(
      {
        [noRepository]: succeeded(""),
        [VIEW]: succeeded("body"),
      },
      0,
      { GITHUB_REPOSITORY: undefined },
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

    const { fake, outcome } = await report({
      ...script,
      [VIEW]: succeeded("body"),
    });

    expect(outcome.exitCode).toBe(0);
    expect(outcome.lines[0]).toContain(
      "::warning::Reporting without a codometer baseline",
    );
    expect(
      fake.commands.filter((line) => line.startsWith("pnpm ")),
    ).toHaveLength(1);
  });

  it("defaults the server to github.com", async () => {
    expect.hasAssertions();

    const { outcome } = await report(
      {
        [DOWNLOAD]: succeeded(),
        [LIST]: succeeded("4242"),
        [VIEW]: succeeded("body"),
      },
      0,
      { GITHUB_SERVER_URL: undefined },
    );

    expect(outcome.lines[0]).toContain(
      "https://github.com/owner/repository/actions/runs/4242",
    );
  });

  it.each([
    [
      "reading the pull request",
      { [LIST]: succeeded(""), [VIEW]: failed("not found", 4) },
      0,
      4,
    ],
    [
      "measuring the changes",
      { [LIST]: succeeded(""), [VIEW]: succeeded("body") },
      3,
      3,
    ],
    [
      "editing the pull request",
      {
        "gh pr edit 7 --body-file=<body>": failed("forbidden", 5),
        [LIST]: succeeded(""),
        [VIEW]: succeeded("body"),
      },
      0,
      5,
    ],
  ])(
    "fails with the code of the step that failed: %s",
    async (_name, script, streamStatus, exitCode) => {
      expect.hasAssertions();

      const { outcome } = await report(script, streamStatus);

      expect(outcome.exitCode).toBe(exitCode);
    },
  );
});
