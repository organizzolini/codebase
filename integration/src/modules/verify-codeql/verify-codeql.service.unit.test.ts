import { ConfigService } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { createProcessesFake } from "@codebase/processes/testing";
import { failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  CODEQL_CHECK_NAME,
  GITHUB_ADVANCED_SECURITY_APP_ID,
} from "./verify-codeql.constants";
import { VerifyCodeqlService } from "./verify-codeql.service";

import type { ExecutionResult } from "@codebase/processes";

const REPOSITORY = "organizzolini/codebase";
const HEAD_SHA = "abc1234";
const RUNS_COMMAND = `gh api --paginate --slurp repos/${REPOSITORY}/actions/runs?head_sha=${HEAD_SHA}&per_page=100`;
const CHECKS_COMMAND = `gh api --paginate --slurp repos/${REPOSITORY}/commits/${HEAD_SHA}/check-runs?per_page=100`;

const runsPage = (workflowRuns: unknown[]): Partial<ExecutionResult> =>
  succeeded(JSON.stringify([{ workflow_runs: workflowRuns }]));

const checksPage = (checkRuns: unknown[]): Partial<ExecutionResult> =>
  succeeded(JSON.stringify([{ check_runs: checkRuns }]));

const codeqlRun = (
  overrides: Record<string, unknown> = {},
): Record<string, unknown> => ({
  conclusion: "success",
  id: 100,
  path: ".github/workflows/codeql.yml",
  status: "completed",
  ...overrides,
});

const codeqlCheck = (
  overrides: Record<string, unknown> = {},
): Record<string, unknown> => ({
  app: { id: GITHUB_ADVANCED_SECURITY_APP_ID },
  conclusion: "success",
  id: 200,
  name: CODEQL_CHECK_NAME,
  status: "completed",
  ...overrides,
});

describe(VerifyCodeqlService, () => {
  const moduleOptions = { mocks: [ConfigService, ExecutionService] };

  const buildService = async (
    environment: Record<string, string | undefined>,
    answer?: (command: string, callIndex: number) => Partial<ExecutionResult>,
  ): Promise<{
    service: VerifyCodeqlService;
    sleep: ReturnType<typeof vi.fn<(milliseconds: number) => Promise<void>>>;
  }> => {
    vi.unstubAllEnvs();
    for (const name of ["GITHUB_REPOSITORY", "HEAD_SHA"]) {
      vi.stubEnv(name, undefined);
    }
    for (const [name, value] of Object.entries(environment)) {
      vi.stubEnv(name, value);
    }

    const fake = createProcessesFake();
    const callCounts = new Map<string, number>();

    vi.spyOn(fake.execution, "execute").mockImplementation(
      (command: readonly string[]): ExecutionResult => {
        const joined = command.join(" ");
        const count = callCounts.get(joined) ?? 0;

        callCounts.set(joined, count + 1);

        const partial = answer?.(joined, count) ?? succeeded("[]");

        return {
          status: 0,
          stderr: "",
          stdout: "",
          timedOut: false,
          ...partial,
        };
      },
    );

    const { module } = await buildTestingModule(VerifyCodeqlService, {
      providers: [
        { provide: ConfigService, useValue: new ConfigService() },
        ...fake.providers,
      ],
    });

    const service = await module.resolve(VerifyCodeqlService);
    const sleep = vi.fn<(milliseconds: number) => Promise<void>>(
      async (): Promise<void> => {
        await Promise.resolve();
      },
    );

    return { service, sleep };
  };

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      VerifyCodeqlService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(VerifyCodeqlService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(VerifyCodeqlService, moduleOptions);
  });

  it.each([
    [{ HEAD_SHA }, "GITHUB_REPOSITORY is unset."],
    [{ GITHUB_REPOSITORY: REPOSITORY }, "HEAD_SHA is unset."],
  ])(
    "fails when required environment is missing: %j",
    async (environment, message) => {
      expect.hasAssertions();

      const { service, sleep } = await buildService(environment);
      const verdict = await service.verify({ sleep });

      expect(verdict).toStrictEqual({ kind: "fail", message });
      expect(sleep).not.toHaveBeenCalled();
    },
  );

  it("passes when the latest CodeQL workflow run and check run both succeed", async () => {
    expect.hasAssertions();

    const { service, sleep } = await buildService(
      { GITHUB_REPOSITORY: REPOSITORY, HEAD_SHA },
      (command) => {
        if (command === RUNS_COMMAND) {
          return runsPage([
            codeqlRun({ conclusion: "failure", id: 90 }),
            codeqlRun({ conclusion: "success", id: 100 }),
            {
              conclusion: "failure",
              id: 999,
              path: ".github/workflows/other.yml",
              status: "completed",
            },
          ]);
        }
        if (command === CHECKS_COMMAND) {
          return checksPage([
            codeqlCheck({ conclusion: "failure", id: 190 }),
            codeqlCheck({ conclusion: "success", id: 200 }),
            {
              app: { id: 15_368 },
              conclusion: "failure",
              id: 999,
              name: CODEQL_CHECK_NAME,
              status: "completed",
            },
          ]);
        }

        return succeeded("[]");
      },
    );

    const verdict = await service.verify({ sleep });

    expect(verdict).toStrictEqual({
      kind: "pass",
      message: "✅ CodeQL passed.",
    });
    expect(sleep).not.toHaveBeenCalled();
  });

  it("polls while the workflow run or check run is still in progress", async () => {
    expect.hasAssertions();

    const { service, sleep } = await buildService(
      { GITHUB_REPOSITORY: REPOSITORY, HEAD_SHA },
      (command, callIndex) => {
        if (command === RUNS_COMMAND) {
          return runsPage([
            codeqlRun({
              conclusion: callIndex === 0 ? null : "success",
              status: callIndex === 0 ? "in_progress" : "completed",
            }),
          ]);
        }
        if (command === CHECKS_COMMAND) {
          if (callIndex === 0) {
            return checksPage([]);
          }
          if (callIndex === 1) {
            return checksPage([
              codeqlCheck({ conclusion: null, status: "in_progress" }),
            ]);
          }

          return checksPage([codeqlCheck()]);
        }

        return succeeded("[]");
      },
    );

    const verdict = await service.verify({
      maximumWaitMilliseconds: 60_000,
      pollIntervalMilliseconds: 10_000,
      sleep,
    });

    expect(verdict).toStrictEqual({
      kind: "pass",
      message: "✅ CodeQL passed.",
    });
    expect(sleep).toHaveBeenCalledTimes(3);
  });

  it("fails when the CodeQL workflow run concludes without success", async () => {
    expect.hasAssertions();

    const { service, sleep } = await buildService(
      { GITHUB_REPOSITORY: REPOSITORY, HEAD_SHA },
      (command) =>
        command === RUNS_COMMAND
          ? runsPage([codeqlRun({ conclusion: "failure" })])
          : checksPage([]),
    );

    const verdict = await service.verify({ sleep });

    expect(verdict).toStrictEqual({
      kind: "fail",
      message: "CodeQL workflow run 100 concluded with 'failure'.",
    });
  });

  it.each([
    ["no CodeQL workflow ran", []],
    ["the CodeQL workflow ran", [codeqlRun()]],
  ])("fails on a neutral check when %s", async (_case, workflowRuns) => {
    expect.hasAssertions();

    const { service, sleep } = await buildService(
      { GITHUB_REPOSITORY: REPOSITORY, HEAD_SHA },
      (command) =>
        command === RUNS_COMMAND
          ? runsPage(workflowRuns)
          : checksPage([codeqlCheck({ conclusion: "neutral" })]),
    );

    const verdict = await service.verify({ sleep });

    expect(verdict).toStrictEqual({
      kind: "fail",
      message:
        "CodeQL check run concluded with 'neutral'. See the CodeQL check's details, fix what it reports, then re-run this job.",
    });
  });

  it("fails after the startup grace period when no CodeQL run or check appears", async () => {
    expect.hasAssertions();

    const { service, sleep } = await buildService(
      { GITHUB_REPOSITORY: REPOSITORY, HEAD_SHA },
      (command) => (command === RUNS_COMMAND ? runsPage([]) : checksPage([])),
    );

    const verdict = await service.verify({
      maximumWaitMilliseconds: 60_000,
      pollIntervalMilliseconds: 10_000,
      sleep,
      startupGraceMilliseconds: 20_000,
    });

    expect(verdict).toStrictEqual({
      kind: "fail",
      message: `No CodeQL check run found for commit ${HEAD_SHA}. Check that .github/workflows/codeql.yml ran for it, then re-run this job.`,
    });
    expect(sleep).toHaveBeenCalledTimes(2);
  });

  it("times out when CodeQL stays in progress past maximumWaitMilliseconds", async () => {
    expect.hasAssertions();

    const { service, sleep } = await buildService(
      { GITHUB_REPOSITORY: REPOSITORY, HEAD_SHA },
      (command) =>
        command === RUNS_COMMAND
          ? runsPage([codeqlRun({ conclusion: null, status: "in_progress" })])
          : checksPage([]),
    );

    const verdict = await service.verify({
      maximumWaitMilliseconds: 20_000,
      pollIntervalMilliseconds: 10_000,
      sleep,
    });

    expect(verdict).toStrictEqual({
      kind: "fail",
      message: `Timed out waiting for CodeQL on commit ${HEAD_SHA}. Once its CodeQL check has finished, re-run this job.`,
    });
    expect(sleep).toHaveBeenCalledTimes(2);
  });

  it("fails cleanly when gh api exits non-zero", async () => {
    expect.hasAssertions();

    const { service, sleep } = await buildService(
      { GITHUB_REPOSITORY: REPOSITORY, HEAD_SHA },
      () => failed("HTTP 403: Resource not accessible by integration"),
    );

    const verdict = await service.verify({ sleep });

    expect(verdict).toStrictEqual({
      kind: "fail",
      message: "HTTP 403: Resource not accessible by integration",
    });
  });
});
