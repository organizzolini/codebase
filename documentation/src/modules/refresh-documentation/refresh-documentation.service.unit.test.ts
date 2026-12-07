import {
  appendFileSync,
  lstatSync,
  renameSync,
  rmSync,
  symlinkSync,
  unlinkSync,
} from "node:fs";
import { setTimeout } from "node:timers/promises";

import { createMock } from "@golevelup/ts-vitest";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  type MockInstance,
  vi,
} from "vitest";

import {
  buildProcessesTestingModule,
  createProcessesFake,
} from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RefreshDocumentationService } from "./refresh-documentation.service";

import type { Command, ExecutionResult } from "@codebase/processes";
import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { Stats } from "node:fs";

vi.mock("node:timers/promises", () => ({
  setTimeout: vi.fn<typeof setTimeout>(),
}));
vi.mock("node:fs", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

const setTimeoutMock = vi.mocked(setTimeout);
const appendFileSyncMock = vi.mocked(appendFileSync);
const rmSyncMock = vi.mocked(rmSync);
const lstatSyncMock = vi.mocked(lstatSync);
const renameSyncMock = vi.mocked(renameSync);
const symlinkSyncMock = vi.mocked(symlinkSync);
const unlinkSyncMock = vi.mocked(unlinkSync);

const OPENWIKI_LINE = "pnpm exec openwiki code --update --print";
const GIT_STATUS_COMMAND = [
  "git",
  "status",
  "--porcelain",
  "--untracked-files=all",
  "--",
  "documentation/openwiki",
  "AGENTS.md",
] as const;
const GIT_STATUS_LINE = GIT_STATUS_COMMAND.join(" ");

let fake: Awaited<ReturnType<typeof buildProcessesTestingModule>>["fake"];
let openwiki: MockInstance<typeof fake.execution.executeAsync>;
let gitStatus: MockInstance<typeof fake.execution.execute>;
const stagedRuns: StagedRun[] = [];

/** What a staged OpenWiki run prints and how it ends. */
interface StagedRun {
  failure?: ExecutionResult["failure"];
  status?: number;
  stderr?: string;
  stdout?: string;
}

/** Makes `git status` report the given porcelain listing. */
function stageGitStatus(stdout: string, status = 0): void {
  fake.script(GIT_STATUS_COMMAND, { status, stdout });
}

/** Makes the next OpenWiki run print and end as given; one left unstaged succeeds silently. */
function stageRun(run: StagedRun = {}): void {
  stagedRuns.push(run);
}

/** Stages `count` runs that all end the same way. */
function stageRuns(count: number, run: StagedRun = {}): void {
  for (let index = 0; index < count; index++) {
    stageRun(run);
  }
}

const BOOKKEEPING_STATUS =
  " M documentation/openwiki/.last-update.json\n M documentation/openwiki/.page-manifest.json\n";

/** What `lstatSync` reports for the root `openwiki`: a symlink, or not. */
function reportEntry(isSymbolicLink: boolean): void {
  lstatSyncMock.mockReturnValue(
    createMock<Stats>({
      isSymbolicLink: () => isSymbolicLink,
    }),
  );
}

describe(RefreshDocumentationService, () => {
  let service: RefreshDocumentationService;
  let standardOutput: MockInstance<typeof process.stdout.write>;
  let standardError: MockInstance<typeof process.stderr.write>;

  beforeAll(async () => {
    const built = await buildProcessesTestingModule(
      RefreshDocumentationService,
    );

    ({ fake } = built);
    service = await built.module.resolve(RefreshDocumentationService);
    const execute = fake.execution.execute.bind(fake.execution);
    const executeAsync = fake.execution.executeAsync.bind(fake.execution);

    openwiki = vi
      .spyOn(fake.execution, "executeAsync")
      .mockImplementation(async (command: Command) => {
        const { failure, status, stderr, stdout } = stagedRuns.shift() ?? {};

        fake.script(command, {
          ...(failure === undefined ? {} : { failure }),
          status: status ?? 0,
          stderr: stderr ?? "",
          stdout: stdout ?? "",
        });

        return executeAsync(command);
      });
    gitStatus = vi
      .spyOn(fake.execution, "execute")
      .mockImplementation((command: Command) => execute(command));
  });

  beforeEach(() => {
    vi.clearAllMocks();
    stagedRuns.length = 0;
    fake.commands.length = 0;
    // GitHub Actions sets both, so a test that needs either states it.
    vi.stubEnv("GITHUB_OUTPUT", "");
    vi.stubEnv("GITHUB_STEP_SUMMARY", "");
    stageGitStatus("");
    standardOutput = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    standardError = vi.spyOn(process.stderr, "write").mockReturnValue(true);
  });

  afterEach(() => {
    standardOutput.mockRestore();
    standardError.mockRestore();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(RefreshDocumentationService, {
      providers: createProcessesFake().providers,
    });

    expect(instance).toBeInstanceOf(RefreshDocumentationService);
  });

  it("runs OpenWiki in the working directory and removes its leftover file", async () => {
    stageRun();

    await expect(service.refresh()).resolves.toBe(true);
    expect(fake.commands).toContain(OPENWIKI_LINE);
    expect(openwiki).toHaveBeenCalledExactlyOnceWith(
      ["pnpm", "exec", "openwiki", "code", "--update", "--print"],
      { output: "tee" },
    );
    expect(rmSyncMock).toHaveBeenCalledWith("CLAUDE.md", { force: true });
  });

  it("reports a failing exit status and still removes the leftover file", async () => {
    stageRuns(4, { status: 1 });

    await expect(service.refresh()).resolves.toBe(false);
    expect(openwiki).toHaveBeenCalledTimes(4);
    expect(setTimeoutMock.mock.calls).toStrictEqual([
      [120_000],
      [240_000],
      [360_000],
    ]);
    expect(rmSyncMock).toHaveBeenCalledWith("CLAUDE.md", { force: true });
  });

  it("starts OpenWiki again after a failure and stops once it succeeds", async () => {
    stageRun({ status: 1 });
    stageRun({ status: 0 });

    await expect(service.refresh()).resolves.toBe(true);
    expect(openwiki).toHaveBeenCalledTimes(2);
    expect(setTimeoutMock).toHaveBeenCalledExactlyOnceWith(120_000);
  });

  it("reports an executable that could not start", async () => {
    stageRuns(4, {
      failure: { code: "ENOENT", message: "spawn pnpm ENOENT" },
      status: 1,
    });

    await expect(service.refresh()).resolves.toBe(false);
    expect(standardError).toHaveBeenCalledWith("Error: spawn pnpm ENOENT\n");
  });

  describe("pages a run skips", () => {
    const skipping = (skipped: number, total: number): string =>
      [
        ...Array.from(
          { length: total },
          (_page, i) =>
            `Documenting page ${String(i + 1)} of ${String(total)} · /${String(i)}.md`,
        ),
        ...Array.from(
          { length: skipped },
          (_page, i) =>
            `/${String(i)}.md was restored after its worker exited without submitting.`,
        ),
        "",
      ].join("\n");

    it("runs again when a clean run skipped pages, and stops once none are skipped", async () => {
      stageRun({ stdout: skipping(2, 3) });
      stageRun({ stdout: skipping(0, 2) });

      await expect(service.refresh()).resolves.toBe(true);
      expect(openwiki).toHaveBeenCalledTimes(2);
      expect(setTimeoutMock).toHaveBeenCalledExactlyOnceWith(120_000);
    });

    it("fails when every attempt skipped every page", async () => {
      stageRuns(4, { stdout: skipping(3, 3) });

      await expect(service.refresh()).resolves.toBe(false);
      expect(openwiki).toHaveBeenCalledTimes(4);
    });

    it("reports the pages refreshed and skipped in the job summary and step output", async () => {
      vi.stubEnv("GITHUB_STEP_SUMMARY", "/runner/summary.md");
      vi.stubEnv("GITHUB_OUTPUT", "/runner/output");
      stageRuns(4, { stdout: skipping(30, 35) });
      stageGitStatus(" M documentation/openwiki/quickstart.md\n");
      await service.refresh();

      expect(appendFileSyncMock).toHaveBeenCalledWith(
        "/runner/summary.md",
        expect.stringContaining(
          "Refreshed 5 of 35 pages. 30 skipped, to be reconsidered on the next run.",
        ),
        "utf8",
      );
      expect(appendFileSyncMock).toHaveBeenCalledWith(
        "/runner/output",
        "wiki-changed=true\npages-refreshed=5\npages-total=35\n",
        "utf8",
      );
    });
  });

  describe("rate limits", () => {
    const now = Date.parse("2026-11-22T21:36:00.000Z");
    const resetting = (milliseconds: number): string =>
      `Rate limit exceeded | metadata: {"headers":{"X-RateLimit-Reset":"${String(now + milliseconds)}"}}\n`;

    beforeEach(() => {
      vi.useFakeTimers({ now, toFake: ["Date"] });
    });

    it("waits until a reset later than the growing wait, plus a margin", async () => {
      stageRun({ status: 1, stderr: resetting(400_000) });
      stageRun();

      await expect(service.refresh()).resolves.toBe(true);
      expect(setTimeoutMock).toHaveBeenCalledExactlyOnceWith(405_000);
    });

    it("never waits less than the growing wait for a reset that comes sooner", async () => {
      stageRun({ status: 1, stderr: resetting(10_000) });
      stageRun();

      await service.refresh();

      expect(setTimeoutMock).toHaveBeenCalledExactlyOnceWith(120_000);
    });

    it("stops retrying when the limit lifts beyond the patience limit", async () => {
      stageRun({ status: 1, stderr: resetting(3_600_000) });

      await expect(service.refresh()).resolves.toBe(false);
      expect(openwiki).toHaveBeenCalledTimes(1);
      expect(setTimeoutMock).not.toHaveBeenCalled();
    });
  });

  describe("the job summary and step output", () => {
    it("lists every attempt in the job summary", async () => {
      expect.hasAssertions();

      vi.stubEnv("GITHUB_STEP_SUMMARY", "/runner/summary.md");
      stageRun({ status: 1, stderr: "Rate limit exceeded\n" });
      stageRun({ stdout: "Documenting page 1 of 1 · /a.md\n" });

      await service.refresh();

      expect(appendFileSyncMock).toHaveBeenCalledWith(
        "/runner/summary.md",
        expect.stringContaining("| 2 | ✅ Succeeded | 1 | 0 | — |"),
        "utf8",
      );
      expect(appendFileSyncMock).toHaveBeenCalledWith(
        "/runner/summary.md",
        expect.stringContaining("| 1 | ❌ Failed | 0 | 0 | — |"),
        "utf8",
      );
    });

    it("still writes the summary when every attempt fails, and no output", async () => {
      expect.hasAssertions();

      vi.stubEnv("GITHUB_STEP_SUMMARY", "/runner/summary.md");
      vi.stubEnv("GITHUB_OUTPUT", "/runner/output");
      stageRuns(4, { status: 1 });

      await service.refresh();

      expect(appendFileSyncMock).toHaveBeenCalledExactlyOnceWith(
        "/runner/summary.md",
        expect.stringContaining("No attempt succeeded."),
        "utf8",
      );
      expect(fake.commands).not.toContain(GIT_STATUS_LINE);
    });

    it.each([
      ["a page changed", " M documentation/openwiki/quickstart.md\n", "true"],
      ["only bookkeeping changed", BOOKKEEPING_STATUS, "false"],
      ["nothing changed", "", "false"],
    ])("publishes wiki-changed when %s", async (_name, status, published) => {
      expect.hasAssertions();

      vi.stubEnv("GITHUB_OUTPUT", "/runner/output");
      stageRun();
      stageGitStatus(status);

      await service.refresh();

      expect(appendFileSyncMock).toHaveBeenCalledExactlyOnceWith(
        "/runner/output",
        `wiki-changed=${published}\npages-refreshed=0\npages-total=0\n`,
        "utf8",
      );
      expect(fake.commands).toContain(GIT_STATUS_LINE);
    });

    it("counts a status it cannot read as a change, so a pull request opens", async () => {
      expect.hasAssertions();

      vi.stubEnv("GITHUB_OUTPUT", "/runner/output");
      stageRun();
      stageGitStatus("", 128);

      await service.refresh();

      expect(appendFileSyncMock).toHaveBeenCalledWith(
        "/runner/output",
        "wiki-changed=true\npages-refreshed=0\npages-total=0\n",
        "utf8",
      );
    });

    it("writes nothing outside GitHub Actions", async () => {
      expect.hasAssertions();

      vi.stubEnv("GITHUB_OUTPUT", undefined);
      stageRun();

      await service.refresh();

      expect(appendFileSyncMock).not.toHaveBeenCalled();
    });

    it("warns, and keeps its result, when a file cannot be written", async () => {
      expect.hasAssertions();

      vi.stubEnv("GITHUB_OUTPUT", "/runner/output");
      appendFileSyncMock.mockImplementation(() => {
        throw new Error("EACCES");
      });
      stageRun();

      await expect(service.refresh()).resolves.toBe(true);
      expect(standardError).toHaveBeenCalledWith(
        "⚠️ Unable to write to GITHUB_OUTPUT: Error: EACCES\n",
      );

      appendFileSyncMock.mockReset();
    });
  });

  describe("the root openwiki symlink", () => {
    it("swaps in the real directory for the run and puts the symlink back", async () => {
      expect.hasAssertions();

      reportEntry(true);
      stageRun();

      await expect(service.refresh()).resolves.toBe(true);
      expect(unlinkSyncMock).toHaveBeenCalledWith("openwiki");
      expect(renameSyncMock).toHaveBeenNthCalledWith(
        1,
        "documentation/openwiki",
        "openwiki",
      );
      expect(renameSyncMock).toHaveBeenNthCalledWith(
        2,
        "openwiki",
        "documentation/openwiki",
      );
      expect(symlinkSyncMock).toHaveBeenCalledWith(
        "documentation/openwiki",
        "openwiki",
      );
      expect(renameSyncMock.mock.invocationCallOrder[0]).toBeLessThan(
        openwiki.mock.invocationCallOrder[0] ?? 0,
      );
      expect(renameSyncMock.mock.invocationCallOrder[1]).toBeGreaterThan(
        openwiki.mock.invocationCallOrder[0] ?? 0,
      );
    });

    it("puts the symlink back before it checks what changed", async () => {
      expect.hasAssertions();

      reportEntry(true);
      stageRun();

      await service.refresh();

      expect(symlinkSyncMock.mock.invocationCallOrder[0]).toBeLessThan(
        gitStatus.mock.invocationCallOrder[0] ?? 0,
      );
    });

    it("puts the symlink back when OpenWiki fails", async () => {
      expect.hasAssertions();

      reportEntry(true);
      stageRuns(4, { status: 1 });

      await expect(service.refresh()).resolves.toBe(false);
      expect(symlinkSyncMock).toHaveBeenCalledTimes(1);
    });

    it("puts the symlink back when the run throws", async () => {
      expect.hasAssertions();

      reportEntry(true);
      openwiki.mockImplementationOnce(() => {
        throw new Error("💥 spawn exploded");
      });

      await expect(service.refresh()).rejects.toThrow("💥 spawn exploded");
      expect(symlinkSyncMock).toHaveBeenCalledTimes(1);
      expect(rmSyncMock).toHaveBeenCalledWith("CLAUDE.md", { force: true });
    });

    it("leaves a real openwiki directory alone", async () => {
      expect.hasAssertions();

      reportEntry(false);
      stageRun();

      await expect(service.refresh()).resolves.toBe(true);
      expect(unlinkSyncMock).not.toHaveBeenCalled();
      expect(renameSyncMock).not.toHaveBeenCalled();
      expect(symlinkSyncMock).not.toHaveBeenCalled();
    });

    it("leaves a missing openwiki entry alone", async () => {
      expect.hasAssertions();

      lstatSyncMock.mockReturnValue(undefined);
      stageRun();

      await expect(service.refresh()).resolves.toBe(true);
      expect(renameSyncMock).not.toHaveBeenCalled();
    });
  });
});
