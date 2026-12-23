import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PullRequestBodyLinksService } from "../../../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";

import { PullRequestSweepService } from "./pull-request-sweep.service";

import type { GithubCliResult } from "../../../pull-request/modules/pull-request-github/pull-request-github.types";
import type { SweptPullRequest } from "./pull-request-sweep.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

const DEPENDENCIES = {
  mocks: [PullRequestGithubService],
  providers: [PullRequestBodyLinksService],
} satisfies TestingModuleOptions;

const CLOSED_AT = "2026-12-23T12:00:00Z";

describe(PullRequestSweepService, () => {
  let service: PullRequestSweepService;
  let github: PullRequestGithubService;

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

  /** Open pull request 12, which closes issue 7. */
  const pullRequest = (
    fields: Partial<SweptPullRequest> = {},
  ): SweptPullRequest => ({
    body: "- Closes #7",
    closedAt: null,
    merged: false,
    number: 12,
    ...fields,
  });

  /** The same pull request, closed at noon. */
  const closedPullRequest = (
    fields: Partial<SweptPullRequest> = {},
  ): SweptPullRequest => pullRequest({ closedAt: CLOSED_AT, ...fields });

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
      : print([
          {
            number: Number(issue),
            parent: null,
            reason: null,
            repository: "repository",
            state: "open",
            status: statuses[issue] ?? null,
          },
        ]);
  };

  beforeEach(async () => {
    vi.useFakeTimers({ now: new Date("2026-12-23T13:00:00Z") });

    const built = await buildTestingModule(
      PullRequestSweepService,
      DEPENDENCIES,
    );

    service = built.instance;
    github = built.mock(PullRequestGithubService);

    open = [];
    closed = [];
    statuses = { "7": "In progress" };
    changes = { "7": ["2026-12-23T10:00:00Z"] };
    vi.mocked(github.run).mockImplementation(answer);
    vi.mocked(github.describeFailure).mockReturnValue("HTTP 500");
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

  it("lists open pull requests and those lately closed unmerged", () => {
    open = [pullRequest(), pullRequest({ number: 13 })];
    closed = [
      closedPullRequest({ number: 14 }),
      closedPullRequest({ merged: true, number: 15 }),
      closedPullRequest({ closedAt: "2026-12-22T12:00:00Z", number: 17 }),
    ];

    expect(service.listCandidates()).toStrictEqual({
      ok: true,
      value: [12, 13, 14],
    });
  });

  it("says why it could not list them", () => {
    vi.mocked(github.run).mockReturnValue({ ...print([]), succeeded: false });

    expect(service.listCandidates()).toStrictEqual({
      failure: "❌ Unable to list pull requests: Error: HTTP 500",
      ok: false,
    });
  });

  it.each(["In progress", "In review"])(
    "finds an issue left %s when its pull request closed",
    (status) => {
      statuses = { "7": status };

      expect(service.findLeftBehind([7], CLOSED_AT)).toStrictEqual({
        failures: [],
        issues: [7],
      });
    },
  );

  it("leaves an issue whose status changed after the closing", () => {
    changes = { "7": ["2026-12-23T10:00:00Z", "2026-12-23T12:30:00Z"] };

    expect(service.findLeftBehind([7], CLOSED_AT).issues).toStrictEqual([]);
  });

  it("leaves an issue that is not started", () => {
    statuses = {};

    expect(service.findLeftBehind([7], CLOSED_AT).issues).toStrictEqual([]);
  });

  it("leaves an issue another open pull request closes", () => {
    open = [pullRequest({ number: 13 })];

    expect(service.findLeftBehind([7], CLOSED_AT).issues).toStrictEqual([]);
  });

  it("fails rather than guesses when no status change is visible", () => {
    statuses = { "7": "In progress", "8": "In progress" };
    changes = { "8": ["2026-12-23T10:00:00Z"] };

    expect(service.findLeftBehind([7, 8], CLOSED_AT)).toStrictEqual({
      failures: [
        "❌ Unable to check issue 7: Error: GitHub lists no change of its status",
      ],
      issues: [8],
    });
  });
});
