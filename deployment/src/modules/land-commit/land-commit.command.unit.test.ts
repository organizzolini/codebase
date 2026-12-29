import { setTimeout } from "node:timers/promises";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands } from "../../../testing/mocks";
import { MainTipService } from "../main-tip/main-tip.service";

import { LandCommitCommand } from "./land-commit.command";
import { LandCommitService } from "./land-commit.service";

import type { ScriptedCommand } from "../../../testing/mocks";

vi.mock("node:timers/promises", () => ({
  setTimeout: vi.fn<() => Promise<void>>(),
}));

const COMMIT =
  "env HUSKY=0 git commit --quiet --message chore(documentation): 📝 write the code reports [skip ci]";
const PUSH = "env HUSKY=0 git push origin HEAD:refs/heads/main";
const QUEUE = "git ls-remote origin refs/heads/gh-readonly-queue/main/*";
const TIP = "git rev-parse FETCH_HEAD";

const rebaseLine = (tip: string): string =>
  `env HUSKY=0 git rebase --quiet ${tip}`;

const runsOf = (tip: string): string =>
  `gh api repos/owner/codebase/actions/workflows/continuous-deployment.yml/runs?head_sha=${tip}&per_page=1 --jq .workflow_runs[] | .conclusion // .status`;

/** Changed reports, an empty merge queue, and a released tip. */
const FREE: Record<string, ScriptedCommand> = {
  "git diff --cached --quiet": failed(),
  [QUEUE]: succeeded(),
  [runsOf("tip")]: succeeded("success\n"),
  [TIP]: succeeded("tip\n"),
};

describe(LandCommitCommand, () => {
  const moduleOptions = {
    mocks: [LandCommitService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;
  let reportLines: string[];

  /** Runs the command over the scripted processes fake, and lists what ran. */
  const runCommand = async (
    script: Record<string, ScriptedCommand>,
  ): Promise<string[]> => {
    const { fake, module } = await buildProcessesTestingModule(
      LandCommitCommand,
      {
        providers: [
          LandCommitService,
          MainTipService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );
    const calls = scriptCommands(fake, script);
    const subject = await module.resolve(LandCommitCommand);

    await subject.run();

    return calls.map(({ line }) => line);
  };

  beforeEach(() => {
    process.exitCode = undefined;
    reportLines = [];
    vi.mocked(setTimeout).mockClear();
    vi.stubEnv("GITHUB_REPOSITORY", "owner/codebase");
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
      LandCommitCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(LandCommitCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(LandCommitCommand, moduleOptions);
  });

  it("commits every change and pushes it onto a free main", async () => {
    expect.hasAssertions();

    const lines = await runCommand(FREE);

    expect(lines).toStrictEqual([
      "git add --all",
      "git diff --cached --quiet",
      COMMIT,
      QUEUE,
      "git fetch --quiet origin main",
      TIP,
      runsOf("tip"),
      rebaseLine("tip"),
      PUSH,
    ]);
    expect(setTimeout).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(0);
  });

  it("commits nothing when no report changed", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      "git diff --cached --quiet": succeeded(),
    });

    expect(lines).toStrictEqual(["git add --all", "git diff --cached --quiet"]);
    expect(reportLines).toStrictEqual([
      "✅ The reports on main are already current",
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("waits for the merge queue to empty", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [QUEUE]: [
        succeeded("fa03e72\trefs/heads/gh-readonly-queue/main/pr-1-dd4627d\n"),
        succeeded(),
      ],
    });

    expect(setTimeout).toHaveBeenCalledTimes(1);
    expect(lines.filter((line) => line === PUSH)).toHaveLength(1);
    expect(reportLines).toHaveLength(2);
  });

  it("waits for the release of main's tip, listed or not yet", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      "git log -1 --format=%B tip": succeeded("feat(lexico): ✨ add a page\n"),
      [runsOf("tip")]: [
        succeeded(),
        succeeded("queued\n"),
        succeeded("in_progress\n"),
        succeeded("success\n"),
      ],
    });

    expect(setTimeout).toHaveBeenCalledTimes(3);
    expect(lines.at(-1)).toBe(PUSH);
    expect(process.exitCode).toBe(0);
  });

  it("leaves main's tip alone when its release failed", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [runsOf("tip")]: succeeded("failure\n"),
    });

    expect(lines).not.toContain(PUSH);
    expect(reportLines).toStrictEqual([
      "⏭️ The release of main's tip failed and can only be run again while it is the tip, so the next merge's run writes the reports",
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("does not wait for a release that a tip's message skipped", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      "git log -1 --format=%B tip": succeeded(
        "chore(documentation): 📝 write the code reports [skip ci]\n",
      ),
      [runsOf("tip")]: succeeded(),
    });

    expect(setTimeout).not.toHaveBeenCalled();
    expect(lines.at(-1)).toBe(PUSH);
  });

  it("waits, saying why, when the releases cannot be read", async () => {
    expect.hasAssertions();

    await runCommand({
      ...FREE,
      [runsOf("tip")]: [failed("HTTP 502\n"), succeeded("success\n")],
    });

    expect(setTimeout).toHaveBeenCalledTimes(1);
    expect(reportLines[0]).toBe("HTTP 502");
    expect(process.exitCode).toBe(0);
  });

  it("tries again on the new tip when main moves before the push", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [PUSH]: [{ status: 1 }, { status: 0 }],
      [runsOf("newer")]: succeeded("success\n"),
      [TIP]: [succeeded("tip\n"), succeeded("newer\n")],
    });

    expect(lines.filter((line) => line.includes("rebase"))).toStrictEqual([
      rebaseLine("tip"),
      rebaseLine("newer"),
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("leaves conflicting files to the newer merge's run", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      "git diff --name-only --diff-filter=U": succeeded("package.json\n"),
      [rebaseLine("tip")]: { status: 1 },
    });

    expect(lines).not.toContain(PUSH);
    expect(reportLines).toStrictEqual([
      "⏭️ A newer merge changed the same files, and its own run writes them instead",
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("fails when the commit cannot be moved for another reason", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [rebaseLine("tip")]: { status: 1 },
    });

    expect(lines).not.toContain(PUSH);
    expect(reportLines).toStrictEqual(["❌ git rebase tip failed"]);
    expect(process.exitCode).toBe(1);
  });

  it("fails when the push is rejected though main has not moved", async () => {
    expect.hasAssertions();

    await runCommand({ ...FREE, [PUSH]: { status: 1 } });

    expect(reportLines).toStrictEqual([
      "❌ git push origin HEAD:refs/heads/main was rejected",
    ]);
    expect(process.exitCode).toBe(1);
  });

  it("gives up after an hour of merges and releases", async () => {
    expect.hasAssertions();

    await runCommand({ ...FREE, [runsOf("tip")]: succeeded("in_progress\n") });

    expect(setTimeout).toHaveBeenCalledTimes(120);
    expect(reportLines.at(-1)).toBe(
      "❌ main was never free of a merge or a release for an hour",
    );
    expect(process.exitCode).toBe(1);
  });
});
