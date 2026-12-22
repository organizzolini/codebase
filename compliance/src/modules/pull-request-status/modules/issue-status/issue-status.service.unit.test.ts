import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";

import { IssueStatusService } from "./issue-status.service";

import type { GithubCliResult } from "../../../pull-request/modules/pull-request-github/pull-request-github.types";

describe(IssueStatusService, () => {
  let service: IssueStatusService;
  let github: PullRequestGithubService;

  /** One `gh` result. */
  const respond = (
    standardOutput: string,
    succeeded = true,
  ): GithubCliResult => ({
    available: true,
    standardError: "",
    standardOutput,
    succeeded,
  });

  /** An issue as the read returns it. */
  const issue = (fields: object = {}): GithubCliResult =>
    respond(
      JSON.stringify({
        pullRequest: false,
        state: "open",
        status: "Todo",
        ...fields,
      }),
    );

  beforeEach(async () => {
    const built = await buildTestingModule(IssueStatusService, {
      mocks: [PullRequestGithubService],
    });

    service = built.instance;
    github = built.mock(PullRequestGithubService);
    vi.mocked(github.describeFailure).mockReturnValue("HTTP 403");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(IssueStatusService, {
      mocks: [PullRequestGithubService],
    });

    expect(instance).toBeInstanceOf(IssueStatusService);
  });

  it("sets the status of an open issue", () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(issue())
      .mockReturnValueOnce(respond(""));

    expect(service.set([7], "In progress")).toStrictEqual({
      failures: [],
      lines: ["✅ Moved issue 7 to In progress"],
    });
    expect(github.run).toHaveBeenLastCalledWith([
      "api",
      "--method",
      "PATCH",
      "repos/{owner}/{repo}/issues/7",
      "--silent",
      "--raw-field",
      "status=In progress",
    ]);
  });

  it.each([
    ["is closed, which a status would reopen", { state: "closed" }],
    ["already has the status", { status: "In progress" }],
    ["is a pull request", { pullRequest: true }],
  ])("writes nothing to one that %s", (_reason, fields) => {
    vi.mocked(github.run).mockReturnValue(issue(fields));

    expect(service.set([7], "In progress")).toStrictEqual({
      failures: [],
      lines: [],
    });
    expect(github.run).toHaveBeenCalledTimes(1);
  });

  it("reports an issue it cannot read, and goes on to the next", () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(respond("", false))
      .mockReturnValueOnce(issue())
      .mockReturnValueOnce(respond(""));

    expect(service.set([7, 8], "In review")).toStrictEqual({
      failures: ["❌ Unable to read issue 7: HTTP 403"],
      lines: ["✅ Moved issue 8 to In review"],
    });
  });

  it("reports an issue it cannot write", () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(issue())
      .mockReturnValueOnce(respond("", false));

    expect(service.set([7], "In review").failures).toStrictEqual([
      "❌ Unable to move issue 7: HTTP 403",
    ]);
  });
});
