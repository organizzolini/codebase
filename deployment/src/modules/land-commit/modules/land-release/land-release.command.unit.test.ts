import { setTimeout } from "node:timers/promises";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { createTemporaryDirectory, failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../../../testing/mocks";
import { MainTipService } from "../../../main-tip/main-tip.service";

import { LandReleaseCommand } from "./land-release.command";
import { LandReleaseService } from "./land-release.service";

import type { ScriptedCommand } from "../../../../../testing/mocks";

vi.mock("node:timers/promises", () => ({
  setTimeout: vi.fn<() => Promise<void>>(),
}));

const PENDING = "git ls-remote origin refs/releases/pending";
const PUSH =
  "env HUSKY=0 git push --atomic origin HEAD:refs/heads/main :refs/releases/pending";
const QUEUE = "git ls-remote origin refs/heads/gh-readonly-queue/main/*";
const QUEUED = succeeded(
  "fa03e72\trefs/heads/gh-readonly-queue/main/pr-1-dd4627d\n",
);
const RUNS = "gh api *";

const HELD = succeeded("abc123\trefs/releases/pending\n");

const TIMES = "git log --format=%at merged..abc123";

/** Seconds since the epoch, the given minutes ago, as git prints them. */
const timeBefore = (minutes: number): string =>
  `${String(Math.floor(Date.now() / 1000) - minutes * 60)}\n`;

/** A new pending release commit and an empty merge queue. */
const FREE: Record<string, ScriptedCommand> = {
  "git merge-base abc123 tip": succeeded("merged\n"),
  "git rev-parse FETCH_HEAD": succeeded("tip\n"),
  "git rev-parse refs/releases/pending": succeeded("abc123\n"),
  [PENDING]: HELD,
  [QUEUE]: succeeded(),
  [TIMES]: succeeded(timeBefore(1)),
};

describe(LandReleaseCommand, () => {
  const moduleOptions = {
    mocks: [LandReleaseService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;
  let reportLines: string[];

  /** Runs the command over the scripted processes fake, and lists what ran. */
  const runCommand = async (
    script: Record<string, ScriptedCommand>,
  ): Promise<string[]> => {
    const { fake, module } = await buildProcessesTestingModule(
      LandReleaseCommand,
      {
        providers: [
          LandReleaseService,
          MainTipService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );
    const calls = scriptCommands(fake, script);
    const subject = await module.resolve(LandReleaseCommand);

    await subject.run();

    return calls.map(({ line }) => line);
  };

  beforeEach(() => {
    process.exitCode = undefined;
    reportLines = [];
    vi.mocked(setTimeout).mockClear();
    vi.stubEnv("GITHUB_REPOSITORY", "owner/codebase");
    vi.stubEnv("GITHUB_RUN_NUMBER", "7");
    vi.stubEnv(
      "RUNNER_TEMP",
      createTemporaryDirectory("runner", TEMPORARY_ROOT),
    );
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
    vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      LandReleaseCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(LandReleaseCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(LandReleaseCommand, moduleOptions);
  });

  it("does nothing when every release commit has landed", async () => {
    expect.hasAssertions();

    await expect(runCommand({ [PENDING]: succeeded() })).resolves.toStrictEqual(
      [PENDING],
    );
    expect(reportLines).toStrictEqual([
      "✅ Every release commit is on main already",
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("lands at once when the merge queue is empty", async () => {
    expect.hasAssertions();

    const lines = await runCommand(FREE);

    expect(lines).toContain(PUSH);
    expect(setTimeout).not.toHaveBeenCalled();
    expect(reportLines).toStrictEqual(["🛬 The release commit is on main"]);
    expect(process.exitCode).toBe(0);
  });

  it("waits for a busy merge queue when no newer release can land it", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [QUEUE]: [QUEUED, succeeded()],
      [RUNS]: succeeded("0\n"),
    });

    expect(setTimeout).toHaveBeenCalledExactlyOnceWith(30_000);
    expect(lines.filter((line) => line === PUSH)).toHaveLength(1);
  });

  it("leaves the commit to a newer release while the merge queue is busy", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [QUEUE]: QUEUED,
      [RUNS]: succeeded("1\n"),
    });

    expect(lines.at(-1)).toBe(
      'gh api repos/owner/codebase/actions/workflows/continuous-deployment.yml/runs?branch=main&per_page=30 --jq [.workflow_runs[] | select(.run_number > 7 and .status != "completed" and (.head_commit.message | startswith("chore(release): 🔖 tag ") | not))] | length',
    );
    expect(lines).not.toContain(PUSH);
    expect(reportLines).toStrictEqual([
      "⏭️ The merge queue is busy, so the release already waiting lands this one's commit with its own",
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("keeps waiting, saying why, when newer runs cannot be read", async () => {
    expect.hasAssertions();

    await runCommand({
      ...FREE,
      [QUEUE]: [QUEUED, succeeded()],
      [RUNS]: failed("HTTP 502\n"),
    });

    expect(reportLines[0]).toBe("HTTP 502");
    expect(setTimeout).toHaveBeenCalledTimes(1);
    expect(process.exitCode).toBe(0);
  });

  it("lands on a busy queue once its oldest commit waited 32 minutes", async () => {
    expect.hasAssertions();

    const script = { ...FREE, [QUEUE]: QUEUED, [RUNS]: succeeded("1\n") };

    await expect(
      runCommand({
        ...script,
        [TIMES]: succeeded(timeBefore(1) + timeBefore(30)),
      }),
    ).resolves.not.toContain(PUSH);
    await expect(
      runCommand({
        ...script,
        [TIMES]: succeeded(timeBefore(1) + timeBefore(33)),
      }),
    ).resolves.toContain(PUSH);
  });

  it("fails when main moves before every push", async () => {
    expect.hasAssertions();

    const lines = await runCommand({ ...FREE, [PUSH]: { status: 1 } });

    expect(lines.filter((line) => line === PUSH)).toHaveLength(74);
    expect(reportLines.at(-1)).toBe(
      "❌ main kept moving while the release commit tried to land; the next release lands it",
    );
    expect(process.exitCode).toBe(1);
  });

  it("looks again after a failed read", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [PENDING]: [failed("offline", 128), HELD],
    });

    expect(lines).toContain(PUSH);
    expect(reportLines[0]).toBe(`❌ ${PENDING} exited 128: offline`);
    expect(process.exitCode).toBe(0);
  });

  it("points at git's output when a replay fails without a conflict", async () => {
    expect.hasAssertions();

    await runCommand({
      ...FREE,
      "env HUSKY=0 git rebase *": failed("bad object", 128),
    });

    expect(reportLines.at(-1)).toContain(
      "❌ The release commits do not apply to main: see git's output above",
    );
    expect(process.exitCode).toBe(1);
  });

  it("fails, saying why, after five failures in a row", async () => {
    expect.hasAssertions();

    const lines = await runCommand({ [PENDING]: failed("offline", 128) });

    expect(lines).toHaveLength(5);
    expect(reportLines.at(-1)).toBe(`❌ ${PENDING} exited 128: offline`);
    expect(process.exitCode).toBe(1);
  });
});
