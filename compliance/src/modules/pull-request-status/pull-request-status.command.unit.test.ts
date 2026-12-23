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

import { IssueHierarchyService } from "../issue/modules/issue-hierarchy/issue-hierarchy.service";
import { PullRequestBodyLinksService } from "../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestContextService } from "../pull-request/modules/pull-request-context/pull-request-context.service";
import { PullRequestGithubService } from "../pull-request/modules/pull-request-github/pull-request-github.service";
import { PullRequestReportService } from "../pull-request/pull-request-report.service";

import { PullRequestMergeabilityService } from "./modules/pull-request-mergeability/pull-request-mergeability.service";
import { PullRequestSweepService } from "./modules/pull-request-sweep/pull-request-sweep.service";
import { PullRequestStatusCommand } from "./pull-request-status.command";
import { PullRequestStatusModule } from "./pull-request-status.module";

import type { PullRequestMergeability } from "./modules/pull-request-mergeability/pull-request-mergeability.types";
import type { IssueMove } from "./pull-request-status.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What PullRequestStatusCommand is built with. */
const DEPENDENCIES = {
  mocks: [
    IssueHierarchyService,
    PullRequestGithubService,
    PullRequestMergeabilityService,
    PullRequestSweepService,
  ],
  providers: [
    PullRequestBodyLinksService,
    PullRequestContextService,
    PullRequestReportService,
  ],
} satisfies TestingModuleOptions;

const mergeability: PullRequestMergeability = {
  body: "- Closes #7\n- Closes #8",
  reason: "every check passed",
  status: "In review",
};

const moves: readonly IssueMove[] = [
  { issue: 7, reason: "it closed", status: "Todo" },
];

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

    expect(mergeabilityService.evaluate).toHaveBeenCalledWith(12);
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
      "ℹ️ Pull request 12: In review, since every check passed",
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
      "ℹ️ Pull request 12: no status to set, since it is closed",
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

  it("parses the all option", () => {
    expect(command.parseAllOption()).toBe(true);
  });

  it.each([[["write"]], [[]]])(
    "says so when the sweep finds nothing to move, given %j",
    async (parameters) => {
      vi.mocked(sweepService.plan).mockResolvedValue({
        failures: [],
        moves: [],
      });

      await command.run(parameters, { all: true });

      expect(mergeabilityService.evaluate).not.toHaveBeenCalled();
      expect(console.info).toHaveBeenCalledWith(
        "✅ Every issue is in step with its pull request",
      );
      expect(process.exit).not.toHaveBeenCalled();
    },
  );

  it("moves what the sweep planned", async () => {
    vi.mocked(sweepService.plan).mockResolvedValue({ failures: [], moves });

    await command.run(["write"], { all: true });

    expect(vi.mocked(issues.move).mock.calls).toStrictEqual([["7", "Todo"]]);
    expect(console.info).toHaveBeenNthCalledWith(
      1,
      "🚥 Issue 7 is due Todo, since it closed",
    );
    expect(console.info).toHaveBeenNthCalledWith(2, "moved");
  });

  it("only reports the sweep without the write argument", async () => {
    vi.mocked(sweepService.plan).mockResolvedValue({ failures: [], moves });

    await command.run([], { all: true });

    expect(issues.move).not.toHaveBeenCalled();
    expect(console.info).toHaveBeenCalledWith(
      "🚥 Issue 7 is due Todo, since it closed",
    );
  });

  it("moves the rest, then exits 1, when part of the sweep failed", async () => {
    vi.mocked(sweepService.plan).mockResolvedValue({
      failures: ["bad"],
      moves,
    });

    await expect(command.run(["write"], { all: true })).rejects.toThrow(
      "process.exit:1",
    );
    expect(issues.move).toHaveBeenCalledTimes(1);
    expect(console.info).toHaveBeenCalledWith("- bad");
  });

  it.each([[["12"]], [["write", "12"]]])(
    "refuses to sweep, given %j",
    async (parameters) => {
      await expect(command.run(parameters, { all: true })).rejects.toThrow(
        "process.exit:1",
      );
      expect(sweepService.plan).not.toHaveBeenCalled();
    },
  );
});
