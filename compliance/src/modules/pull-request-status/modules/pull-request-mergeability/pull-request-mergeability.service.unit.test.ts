import { readFileSync } from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";

import {
  MERGEABILITY_ATTEMPTS,
  STATUS_CHECK_NAME,
} from "./pull-request-mergeability.constants";
import { PullRequestMergeabilityService } from "./pull-request-mergeability.service";

import type { GithubCliResult } from "../../../pull-request/modules/pull-request-github/pull-request-github.types";

vi.mock("node:timers/promises", () => ({
  setTimeout: vi.fn<() => Promise<void>>(),
}));

describe(PullRequestMergeabilityService, () => {
  let service: PullRequestMergeabilityService;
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
      mergeable: true,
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

    const built = await buildTestingModule(PullRequestMergeabilityService, {
      mocks: [PullRequestGithubService],
      providers: [ExecutionService],
    });

    service = built.instance;
    github = built.mock(PullRequestGithubService);
    vi.mocked(github.describeFailure).mockReturnValue("HTTP 404");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PullRequestMergeabilityService,
      {
        mocks: [PullRequestGithubService],
        providers: [ExecutionService],
      },
    );

    expect(instance).toBeInstanceOf(PullRequestMergeabilityService);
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

  it("is in review when every other check passed and nothing conflicts", async () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(pullRequest())
      .mockReturnValueOnce(
        checks(["Lint", "success"], ["Issue", "skipped"], ["🚥 Status", null]),
      );

    await expect(service.evaluate(12)).resolves.toStrictEqual({
      ok: true,
      value: {
        body: "body",
        reason: "every check passed and nothing conflicts",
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
    ["in conflict", { mergeable: false }],
  ])("is in progress while %s, without reading checks", async (_, fields) => {
    vi.mocked(github.run).mockReturnValue(pullRequest(fields));

    await expect(evaluate()).resolves.toBe("In progress");
    expect(github.run).toHaveBeenCalledTimes(1);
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
    expect(setTimeout).toHaveBeenCalledTimes(MERGEABILITY_ATTEMPTS - 1);
  });

  it("earns no status when mergeability stays unknown, as in the merge queue", async () => {
    vi.mocked(github.run).mockReturnValue(pullRequest({ mergeable: null }));

    await expect(evaluate()).resolves.toBeUndefined();
    expect(github.run).toHaveBeenCalledTimes(MERGEABILITY_ATTEMPTS);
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

  describe("findConflicting", () => {
    it("finds the open pull requests with a conflict", async () => {
      vi.mocked(github.run)
        .mockReturnValueOnce(pullRequest())
        .mockReturnValueOnce(pullRequest({ mergeable: false }))
        .mockReturnValueOnce(
          pullRequest({ mergeable: false, state: "closed" }),
        );

      await expect(service.findConflicting([1, 2, 3])).resolves.toStrictEqual({
        conflicting: new Set([2]),
        failures: [],
        unknown: [],
      });
      expect(setTimeout).not.toHaveBeenCalled();
    });

    it("looks again only at those GitHub has not worked out", async () => {
      vi.mocked(github.run)
        .mockReturnValueOnce(pullRequest({ mergeable: null }))
        .mockReturnValueOnce(pullRequest())
        .mockReturnValueOnce(pullRequest({ mergeable: false }));

      const { conflicting } = await service.findConflicting([1, 2]);

      expect(conflicting).toStrictEqual(new Set([1]));
      expect(github.run).toHaveBeenCalledTimes(3);
      expect(setTimeout).toHaveBeenCalledTimes(1);
    });

    it("gives up on one that stays unknown, as in the merge queue", async () => {
      vi.mocked(github.run).mockReturnValue(pullRequest({ mergeable: null }));

      const { conflicting } = await service.findConflicting([1]);

      expect(conflicting.size).toBe(0);
      expect(github.run).toHaveBeenCalledTimes(MERGEABILITY_ATTEMPTS);
    });

    it("reports one it cannot read and still judges the rest", async () => {
      vi.mocked(github.run)
        .mockReturnValueOnce({ ...respond({}), succeeded: false })
        .mockReturnValueOnce(pullRequest({ mergeable: false }));

      await expect(service.findConflicting([1, 2])).resolves.toStrictEqual({
        conflicting: new Set([2]),
        failures: ["❌ Unable to evaluate pull request 1: HTTP 404"],
        unknown: [],
      });
    });
  });
});
