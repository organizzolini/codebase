import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { mockProcessExit, overrideEnvironment } from "@codebase/testing";
import { bootModule, buildTestingModule } from "@codebase/testing/nestjs";

import { GithubCliService } from "../github-cli/github-cli.service";
import { IssueHierarchyService } from "../issue/modules/issue-hierarchy/issue-hierarchy.service";
import { StepSummaryService } from "../issue/modules/step-summary/step-summary.service";
import { PullRequestBodyLinksService } from "../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestContextService } from "../pull-request/modules/pull-request-context/pull-request-context.service";
import { PullRequestReportService } from "../pull-request/pull-request-report.service";

import { PullRequestMergeabilityService } from "./modules/pull-request-mergeability/pull-request-mergeability.service";
import { PullRequestSweepService } from "./modules/pull-request-sweep/pull-request-sweep.service";
import { PullRequestStatusCommand } from "./pull-request-status.command";
import { PullRequestStatusModule } from "./pull-request-status.module";

import type { PullRequestMergeability } from "./modules/pull-request-mergeability/pull-request-mergeability.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What PullRequestStatusCommand is built with. */
const DEPENDENCIES = {
  mocks: [
    IssueHierarchyService,
    GithubCliService,
    PullRequestMergeabilityService,
    PullRequestSweepService,
  ],
  providers: [
    PullRequestBodyLinksService,
    PullRequestContextService,
    PullRequestReportService,
    StepSummaryService,
  ],
} satisfies TestingModuleOptions;

const mergeability: PullRequestMergeability = {
  body: "- Closes #7\n- Closes #8",
  closedAt: null,
  reason: "every check passed",
  status: "In review",
};

describe(PullRequestStatusCommand, () => {
  let command: PullRequestStatusCommand;
  let issues: IssueHierarchyService;
  let mergeabilityService: PullRequestMergeabilityService;
  let sweepService: PullRequestSweepService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      PullRequestStatusCommand,
      DEPENDENCIES,
    );

    command = built.instance;
    issues = built.mock(IssueHierarchyService);
    mergeabilityService = built.mock(PullRequestMergeabilityService);
    sweepService = built.mock(PullRequestSweepService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockProcessExit();
    overrideEnvironment({
      GITHUB_EVENT_NAME: "pull_request",
      GITHUB_STEP_SUMMARY: undefined,
      PULL_REQUEST_NUMBER: "12",
    });
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.mocked(mergeabilityService.evaluate).mockResolvedValue({
      ok: true,
      value: mergeability,
    });
    vi.mocked(issues.move).mockReturnValue({ failures: [], lines: ["moved"] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PullRequestStatusCommand,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(PullRequestStatusCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PullRequestStatusCommand, DEPENDENCIES);
  });

  it("boots its module with its child modules", async () => {
    const booted = await bootModule(PullRequestStatusModule);

    expect(booted.get(PullRequestStatusCommand)).toBeInstanceOf(
      PullRequestStatusCommand,
    );
  });

  it("moves every issue the event's pull request closes", async () => {
    await command.run([]);

    expect(mergeabilityService.evaluate).toHaveBeenCalledWith(12, {
      conflictsOnly: false,
    });
    expect(vi.mocked(issues.move).mock.calls).toStrictEqual([
      ["7", "In review"],
      ["8", "In review"],
    ]);
    expect(process.exit).not.toHaveBeenCalled();
  });

  it("only reports without the write argument", async () => {
    await command.run(["12"]);

    expect(issues.move).not.toHaveBeenCalled();
    expect(console.info).toHaveBeenCalledWith(
      "🚥 Pull request 12: In review, since every check passed",
    );
  });

  it("sets nothing when no status was earned", async () => {
    vi.mocked(mergeabilityService.evaluate).mockResolvedValue({
      ok: true,
      value: { ...mergeability, reason: "it is closed", status: undefined },
    });

    await command.run([]);

    expect(issues.move).not.toHaveBeenCalled();
    expect(console.info).toHaveBeenCalledWith(
      "🚥 Pull request 12: no status to set, since it is closed",
    );
  });

  it("moves the other issues, then exits 1, when one fails", async () => {
    vi.mocked(issues.move).mockReturnValueOnce({
      failures: ["bad"],
      lines: [],
    });

    await expect(command.run([])).rejects.toThrow("process.exit:1");
    expect(issues.move).toHaveBeenCalledTimes(2);
  });

  it("exits 1 before any write on an unusable number", async () => {
    await expect(command.run(["twelve"])).rejects.toThrow("process.exit:1");
    expect(mergeabilityService.evaluate).not.toHaveBeenCalled();
  });

  it("exits 1 before any write when the pull request cannot be evaluated", async () => {
    vi.mocked(mergeabilityService.evaluate).mockResolvedValue({
      failure: "no",
      ok: false,
    });

    await expect(command.run([])).rejects.toThrow("process.exit:1");
    expect(issues.move).not.toHaveBeenCalled();
  });

  describe("with --all", () => {
    const closing: PullRequestMergeability = {
      ...mergeability,
      closedAt: "2026-12-23T12:00:00Z",
      reason: "it closed without merging",
      status: "Todo",
    };

    beforeEach(() => {
      vi.mocked(sweepService.listCandidates).mockReturnValue({
        ok: true,
        value: [12],
      });
      vi.mocked(sweepService.findLeftBehind).mockReturnValue({
        failures: [],
        issues: [8],
      });
    });

    it("parses the option", () => {
      expect(command.parseAllOption()).toBe(true);
    });

    it("moves every issue of a pull request with a conflict", async () => {
      vi.mocked(mergeabilityService.evaluate).mockResolvedValue({
        ok: true,
        value: { ...mergeability, status: "In progress" },
      });

      await command.run(["write"], { all: true });

      expect(mergeabilityService.evaluate).toHaveBeenCalledWith(12, {
        conflictsOnly: true,
      });
      expect(vi.mocked(issues.move).mock.calls).toStrictEqual([
        ["7", "In progress"],
        ["8", "In progress"],
      ]);
    });

    it("moves only the issues a closed pull request left behind", async () => {
      vi.mocked(mergeabilityService.evaluate).mockResolvedValue({
        ok: true,
        value: closing,
      });

      await command.run(["write"], { all: true });

      expect(sweepService.findLeftBehind).toHaveBeenCalledWith(
        [7, 8],
        "2026-12-23T12:00:00Z",
      );
      expect(vi.mocked(issues.move).mock.calls).toStrictEqual([["8", "Todo"]]);
    });

    it("moves one pull request's issues while another settles", async () => {
      let settle = (): void => {};

      vi.mocked(sweepService.listCandidates).mockReturnValue({
        ok: true,
        value: [12, 13],
      });
      vi.mocked(mergeabilityService.evaluate).mockImplementationOnce(
        async () => {
          await new Promise<void>((resolve) => {
            settle = resolve;
          });

          return { failure: "unread", ok: false };
        },
      );

      const running = command.run(["write"], { all: true });

      await vi.waitFor(() => {
        expect(issues.move).toHaveBeenCalledTimes(2);
      });
      settle();

      await expect(running).rejects.toThrow("process.exit:1");
      expect(console.info).toHaveBeenCalledWith("- unread");
    });

    it("says so when nothing is left to move", async () => {
      vi.mocked(mergeabilityService.evaluate).mockResolvedValue({
        ok: true,
        value: closing,
      });
      vi.mocked(sweepService.findLeftBehind).mockReturnValue({
        failures: [],
        issues: [],
      });

      await command.run(["write"], { all: true });

      expect(issues.move).not.toHaveBeenCalled();
      expect(vi.mocked(console.info)).toHaveBeenCalledExactlyOnceWith(
        "✅ Every issue is in step with its pull request",
      );
    });

    it("only reports without the write argument", async () => {
      await command.run([], { all: true });

      expect(issues.move).not.toHaveBeenCalled();
      expect(process.exit).not.toHaveBeenCalled();
    });

    it.each([[["12"]], [["write", "12"]]])(
      "exits 1 before any read, given %j",
      async (parameters) => {
        await expect(command.run(parameters, { all: true })).rejects.toThrow(
          "process.exit:1",
        );
        expect(sweepService.listCandidates).not.toHaveBeenCalled();
      },
    );

    it("exits 1 when the pull requests cannot be listed", async () => {
      vi.mocked(sweepService.listCandidates).mockReturnValue({
        failure: "no",
        ok: false,
      });

      await expect(command.run(["write"], { all: true })).rejects.toThrow(
        "process.exit:1",
      );
      expect(mergeabilityService.evaluate).not.toHaveBeenCalled();
    });
  });
});
