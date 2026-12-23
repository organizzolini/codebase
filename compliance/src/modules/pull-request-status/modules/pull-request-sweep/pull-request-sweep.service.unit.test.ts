import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PullRequestBodyLinksService } from "../../../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";
import { PullRequestMergeabilityService } from "../pull-request-mergeability/pull-request-mergeability.service";

import { PullRequestSweepService } from "./pull-request-sweep.service";

import type { GithubCliResult } from "../../../pull-request/modules/pull-request-github/pull-request-github.types";
import type { IssueMove } from "../../pull-request-status.types";
import type { SweepPlan, SweptPullRequest } from "./pull-request-sweep.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

const DEPENDENCIES = {
  mocks: [PullRequestGithubService, PullRequestMergeabilityService],
  providers: [PullRequestBodyLinksService],
} satisfies TestingModuleOptions;

describe(PullRequestSweepService, () => {
  let service: PullRequestSweepService;
  let github: PullRequestGithubService;
  let mergeability: PullRequestMergeabilityService;

  let open: SweptPullRequest[];
  let closed: SweptPullRequest[];
  let statuses: Record<string, string>;
  let changes: Record<string, string[]>;

  /** What `gh` prints for these documents, one per line. */
  const print = (documents: readonly unknown[]): GithubCliResult => ({
    available: true,
    standardError: "",
    standardOutput: documents
      .map((document) => `${JSON.stringify(document)}\n`)
      .join(""),
    succeeded: true,
  });

  const nothing: SweepPlan = { failures: [], moves: [] };

  const returned: IssueMove = {
    issue: 7,
    reason: "pull request 12 closed without merging",
    status: "Todo",
  };

  /** Open pull request 12, which closes issue 7. */
  const pullRequest = (
    fields: Partial<SweptPullRequest> = {},
  ): SweptPullRequest => ({
    body: "- Closes #7",
    closedAt: null,
    internal: true,
    merged: false,
    number: 12,
    ...fields,
  });

  /** The same pull request, closed at noon. */
  const closedPullRequest = (
    fields: Partial<SweptPullRequest> = {},
  ): SweptPullRequest =>
    pullRequest({ closedAt: "2026-12-23T12:00:00Z", ...fields });

  /** Answers one `gh api` call from the state above. */
  const answer = (commandArguments: readonly string[]): GithubCliResult => {
    const endpoint =
      commandArguments.find((argument) => argument.startsWith("repos/")) ?? "";
    const issue = /issues\/(\d+)/u.exec(endpoint)?.[1] ?? "";

    if (endpoint.includes("state=open")) {
      return print(open);
    }

    if (endpoint.includes("state=closed")) {
      return print(closed);
    }

    return endpoint.includes("/timeline")
      ? print((changes[issue] ?? []).map((changedAt) => ({ changedAt })))
      : print([{ status: statuses[issue] ?? null }]);
  };

  beforeEach(async () => {
    vi.useFakeTimers({ now: new Date("2026-12-23T13:00:00Z") });

    const built = await buildTestingModule(
      PullRequestSweepService,
      DEPENDENCIES,
    );

    service = built.instance;
    github = built.mock(PullRequestGithubService);
    mergeability = built.mock(PullRequestMergeabilityService);

    open = [];
    closed = [];
    statuses = { "7": "In progress" };
    changes = { "7": ["2026-12-23T10:00:00Z"] };
    vi.mocked(github.run).mockImplementation(answer);
    vi.mocked(github.describeFailure).mockReturnValue("HTTP 500");
    vi.mocked(mergeability.findConflicting).mockResolvedValue({
      conflicting: new Set(),
      failures: [],
      unknown: [],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PullRequestSweepService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(PullRequestSweepService);
  });

  it("starts the issues of an open pull request with a conflict", async () => {
    open = [pullRequest(), pullRequest({ body: "Closes #8", number: 13 })];
    vi.mocked(mergeability.findConflicting).mockResolvedValue({
      conflicting: new Set([12]),
      failures: [],
      unknown: [],
    });

    await expect(service.plan()).resolves.toStrictEqual({
      failures: [],
      moves: [
        {
          issue: 7,
          reason: "pull request 12 has a conflict",
          status: "In progress",
        },
      ],
    });
    expect(mergeability.findConflicting).toHaveBeenCalledWith([12, 13]);
  });

  it.each(["In progress", "In review"])(
    "returns an issue left %s by a closed pull request to Todo",
    async (status) => {
      statuses = { "7": status };
      closed = [closedPullRequest()];

      await expect(service.plan()).resolves.toStrictEqual({
        failures: [],
        moves: [returned],
      });
    },
  );

  it.each([
    ["merged", { merged: true }],
    ["came from a fork", { internal: false }],
    ["closed over a day ago", { closedAt: "2026-12-22T12:00:00Z" }],
    ["closes no issue", { body: "Related to #7" }],
  ])("leaves the issue when the pull request %s", async (_, fields) => {
    closed = [closedPullRequest(fields)];

    await expect(service.plan()).resolves.toStrictEqual(nothing);
  });

  it("leaves an issue whose status changed after the closing", async () => {
    closed = [closedPullRequest()];
    changes = { "7": ["2026-12-23T10:00:00Z", "2026-12-23T12:30:00Z"] };

    await expect(service.plan()).resolves.toStrictEqual(nothing);
  });

  it("judges an issue by the latest pull request that closed", async () => {
    closed = [
      closedPullRequest({ closedAt: "2026-12-23T12:45:00Z", number: 13 }),
      closedPullRequest(),
    ];
    changes = { "7": ["2026-12-23T12:30:00Z"] };

    const { moves } = await service.plan();

    expect(moves).toStrictEqual([
      { ...returned, reason: "pull request 13 closed without merging" },
    ]);
  });

  it("leaves an issue that is not started", async () => {
    closed = [closedPullRequest()];
    statuses = {};

    await expect(service.plan()).resolves.toStrictEqual(nothing);
  });

  it("leaves an issue another open pull request closes", async () => {
    closed = [closedPullRequest()];
    open = [pullRequest({ number: 13 })];

    await expect(service.plan()).resolves.toStrictEqual(nothing);
  });

  it("does not let a fork hold or move an issue", async () => {
    closed = [closedPullRequest()];
    open = [pullRequest({ internal: false, number: 13 })];

    const { moves } = await service.plan();

    expect(mergeability.findConflicting).toHaveBeenCalledWith([]);
    expect(moves).toStrictEqual([returned]);
  });

  it("judges by the pull requests as they are after the wait", async () => {
    open = [pullRequest()];
    vi.mocked(mergeability.findConflicting).mockImplementation(async () => {
      await Promise.resolve();
      open = [pullRequest({ body: "Closes #8", number: 13 })];
      closed = [
        closedPullRequest(),
        closedPullRequest({ body: "Closes #8", number: 11 }),
      ];
      statuses = { "7": "In review", "8": "In review" };
      changes = { ...changes, "8": ["2026-12-23T10:00:00Z"] };

      return {
        conflicting: new Set([12]),
        failures: [],
        unknown: [],
      };
    });

    await expect(service.plan()).resolves.toStrictEqual({
      failures: [],
      moves: [returned],
    });
  });

  it("fails rather than guesses when no status change is visible", async () => {
    closed = [closedPullRequest()];
    changes = {};

    await expect(service.plan()).resolves.toStrictEqual({
      failures: [
        "❌ Unable to check issue 7: Error: GitHub lists no change of its status",
      ],
      moves: [],
    });
  });

  it("reports what it could not read and still plans the rest", async () => {
    closed = [closedPullRequest()];
    vi.mocked(mergeability.findConflicting).mockResolvedValue({
      conflicting: new Set(),
      failures: ["unread"],
      unknown: [],
    });

    await expect(service.plan()).resolves.toStrictEqual({
      failures: ["unread"],
      moves: [returned],
    });
  });

  it("plans nothing when the pull requests cannot be listed", async () => {
    vi.mocked(github.run).mockReturnValue({ ...print([]), succeeded: false });

    await expect(service.plan()).resolves.toStrictEqual({
      failures: ["❌ Unable to list pull requests: Error: HTTP 500"],
      moves: [],
    });
    expect(mergeability.findConflicting).not.toHaveBeenCalled();
  });
});
