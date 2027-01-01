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

/** A pending release commit and an empty merge queue. */
const FREE: Record<string, ScriptedCommand> = {
  "git rev-parse FETCH_HEAD": succeeded("tip\n"),
  "git rev-parse refs/releases/pending": succeeded("abc123\n"),
  [PENDING]: succeeded("abc123\trefs/releases/pending\n"),
  [QUEUE]: succeeded(),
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
      'gh api repos/owner/codebase/actions/workflows/continuous-deployment.yml/runs?branch=main&per_page=30 --jq [.workflow_runs[] | select(.run_number > 7 and .status != "completed" and (.head_commit.message | startswith("chore(release): ") | not))] | length',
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

  it("lands on a queue that stays busy for longer than a group may take", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [QUEUE]: QUEUED,
      [RUNS]: succeeded("0\n"),
    });

    expect(setTimeout).toHaveBeenCalledTimes(64);
    expect(lines).toContain(PUSH);
    expect(process.exitCode).toBe(0);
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

  it("fails, saying why, when the pending commits cannot be read", async () => {
    expect.hasAssertions();

    await runCommand({ [PENDING]: failed("offline", 128) });

    expect(reportLines).toStrictEqual([`❌ ${PENDING} exited 128: offline`]);
    expect(process.exitCode).toBe(1);
  });
});
