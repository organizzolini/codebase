import { readFileSync } from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";

import {
  READINESS_ATTEMPTS,
  STATUS_CHECK_NAME,
} from "./pull-request-readiness.constants";
import { PullRequestReadinessService } from "./pull-request-readiness.service";

import type { GithubCliResult } from "../../../pull-request/modules/pull-request-github/pull-request-github.types";

vi.mock("node:timers/promises", () => ({
  setTimeout: vi.fn<() => Promise<void>>(),
}));

describe(PullRequestReadinessService, () => {
  let service: PullRequestReadinessService;
  let github: PullRequestGithubService;

  /** One successful `gh` result holding this document. */
  const respond = (document: unknown): GithubCliResult => ({
    available: true,
    standardError: "",
    standardOutput: JSON.stringify(document),
    succeeded: true,
  });

  /** A pull request, ready to merge unless a field says otherwise. */
  const pullRequest = (fields: object = {}): GithubCliResult =>
    respond({
      body: "body",
      draft: false,
      mergeableState: "unstable",
      merged: false,
      sha: "abc",
      state: "open",
      ...fields,
    });

  /** One page of check runs, oldest first. */
  const checks = (
    ...runs: readonly (readonly [name: string, conclusion: null | string])[]
  ): GithubCliResult =>
    respond([
      {
        check_runs: runs.map(([name, conclusion], id) => ({
          conclusion,
          id,
          name,
        })),
      },
    ]);

  /** The status earned, or the failure. */
  const evaluate = async (): Promise<string | undefined> => {
    const result = await service.evaluate(12);

    return result.ok ? result.value.status : result.failure;
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const built = await buildTestingModule(PullRequestReadinessService, {
      mocks: [PullRequestGithubService],
      providers: [ExecutionService],
    });

    service = built.instance;
    github = built.mock(PullRequestGithubService);
    vi.mocked(github.describeFailure).mockReturnValue("HTTP 404");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PullRequestReadinessService, {
      mocks: [PullRequestGithubService],
      providers: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(PullRequestReadinessService);
  });

  it.each(["continuous-compliance", "continuous-integration"])(
    "ignores the status job by the name %s gives it",
    (workflow) => {
      const content = readFileSync(
        path.join(
          import.meta.dirname,
          `../../../../../../.github/workflows/${workflow}.yml`,
        ),
        "utf8",
      );

      expect(content).toContain(
        `\n  status:\n    name: ${STATUS_CHECK_NAME}\n`,
      );
    },
  );

  it("is in review when every other check passed and it can merge", async () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(pullRequest())
      .mockReturnValueOnce(
        checks(["Lint", "success"], ["Issue", "skipped"], ["🚥 Status", null]),
      );

    await expect(service.evaluate(12)).resolves.toStrictEqual({
      ok: true,
      value: {
        body: "body",
        reason: "every check passed and it can merge",
        status: "In review",
      },
    });
  });

  it("judges a check by its newest run", async () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(pullRequest())
      .mockReturnValueOnce(
        checks(["Comply", "cancelled"], ["Comply", "success"]),
      );

    await expect(evaluate()).resolves.toBe("In review");
  });

  it.each([
    ["a draft", { draft: true }],
    ["in conflict", { mergeableState: "dirty" }],
  ])("is in progress while %s, without reading checks", async (_, fields) => {
    vi.mocked(github.run).mockReturnValue(pullRequest(fields));

    await expect(evaluate()).resolves.toBe("In progress");
    expect(github.run).toHaveBeenCalledTimes(1);
  });

  it("looks again when blocked with every check passed, since GitHub lags", async () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(pullRequest({ mergeableState: "blocked" }))
      .mockReturnValueOnce(checks(["Lint", "success"]))
      .mockReturnValueOnce(pullRequest({ mergeableState: "clean" }))
      .mockReturnValueOnce(checks(["Lint", "success"]));

    await expect(evaluate()).resolves.toBe("In review");
    expect(setTimeout).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["at once while a check runs", null, 0],
    ["at once when a check failed", "failure", 0],
    ["after waiting, for a review thread", "success", READINESS_ATTEMPTS - 1],
  ])("is in progress when blocked, %s", async (_, conclusion, waits) => {
    vi.mocked(github.run).mockImplementation(([, argument]) =>
      argument === "--paginate"
        ? checks(["Lint", conclusion])
        : pullRequest({ mergeableState: "blocked" }),
    );

    await expect(evaluate()).resolves.toBe("In progress");
    expect(setTimeout).toHaveBeenCalledTimes(waits);
  });

  it("is in progress at once when an optional check failed", async () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(pullRequest())
      .mockReturnValueOnce(
        checks(["codecov/patch", "failure"], ["Lint", null]),
      );

    await expect(evaluate()).resolves.toBe("In progress");
    expect(setTimeout).not.toHaveBeenCalled();
  });

  it("looks again while a check is running", async () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(pullRequest())
      .mockReturnValueOnce(checks(["codecov/patch", null]))
      .mockReturnValueOnce(pullRequest())
      .mockReturnValueOnce(checks(["codecov/patch", "success"]));

    await expect(evaluate()).resolves.toBe("In review");
    expect(setTimeout).toHaveBeenCalledTimes(1);
  });

  it("is in progress when a check never finishes", async () => {
    vi.mocked(github.run).mockImplementation(([, argument]) =>
      argument === "--paginate" ? checks(["slow", null]) : pullRequest(),
    );

    await expect(evaluate()).resolves.toBe("In progress");
    expect(setTimeout).toHaveBeenCalledTimes(READINESS_ATTEMPTS - 1);
  });

  it("earns no status when mergeability stays unknown, as in the merge queue", async () => {
    vi.mocked(github.run).mockReturnValue(
      pullRequest({ mergeableState: "unknown" }),
    );

    await expect(evaluate()).resolves.toBeUndefined();
    expect(github.run).toHaveBeenCalledTimes(READINESS_ATTEMPTS);
  });

  it.each([
    ["no status once merged", true, undefined],
    ["Todo once closed without merging", false, "Todo"],
  ])("earns %s", async (_, merged, status) => {
    vi.mocked(github.run).mockReturnValue(
      pullRequest({ merged, state: "closed" }),
    );

    await expect(evaluate()).resolves.toBe(status);
    expect(setTimeout).not.toHaveBeenCalled();
  });

  it("reports a pull request it cannot read", async () => {
    vi.mocked(github.run).mockReturnValue({ ...respond({}), succeeded: false });

    await expect(evaluate()).resolves.toBe(
      "❌ Unable to evaluate pull request 12: HTTP 404",
    );
  });
});
