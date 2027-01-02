import { setTimeout } from "node:timers/promises";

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
const QUEUED = succeeded(
  "fa03e72\trefs/heads/gh-readonly-queue/main/pr-1-dd4627d\n",
);
const TIP = "git rev-parse FETCH_HEAD";

const rebaseLine = (tip: string): string =>
  `env HUSKY=0 git rebase --quiet ${tip}`;

/** Changed reports and an empty merge queue. */
const FREE: Record<string, ScriptedCommand> = {
  "git diff --cached --quiet": failed(),
  [QUEUE]: succeeded(),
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
        providers: [LandCommitService, MainTipService],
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
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
    vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
  });

  afterEach(() => {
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
      [QUEUE]: [QUEUED, succeeded()],
    });

    expect(setTimeout).toHaveBeenCalledTimes(1);
    expect(lines.filter((line) => line === PUSH)).toHaveLength(1);
    expect(reportLines).toHaveLength(2);
  });

  it("tries again on the new tip when main moves before the push", async () => {
    expect.hasAssertions();

    const lines = await runCommand({
      ...FREE,
      [PUSH]: [{ status: 1 }, { status: 0 }],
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

  it("gives up after an hour of merges", async () => {
    expect.hasAssertions();

    await runCommand({ ...FREE, [QUEUE]: QUEUED });

    expect(setTimeout).toHaveBeenCalledTimes(120);
    expect(reportLines.at(-1)).toBe(
      "❌ main was never free of a merge for an hour",
    );
    expect(process.exitCode).toBe(1);
  });
});
