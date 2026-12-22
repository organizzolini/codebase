import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import {
  buildProcessesTestingModule,
  type createProcessesFake,
} from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GITHUB_CLI_BINARY } from "./pull-request-github.constants";
import { PullRequestGithubService } from "./pull-request-github.service";

import type { Command, ExecutionResult } from "@codebase/processes";

type ProcessesFake = ReturnType<typeof createProcessesFake>;

const LABELS_ENDPOINT = "repos/{owner}/{repo}/labels";
const READ_LABELS: Command = [
  GITHUB_CLI_BINARY,
  "api",
  "--paginate",
  "--slurp",
  LABELS_ENDPOINT,
];
const VIEW: Command = [GITHUB_CLI_BINARY, "pr", "view", "7"];
const VERSION: Command = [GITHUB_CLI_BINARY, "--version"];

describe(PullRequestGithubService, () => {
  let fake: ProcessesFake;
  let service: PullRequestGithubService;

  /** Makes the next run of this command complete like this. */
  const completeWith = (
    command: Command,
    result: Partial<ExecutionResult>,
  ): void => {
    fake.script(command, result);
  };

  beforeEach(async () => {
    const built = await buildProcessesTestingModule(PullRequestGithubService);

    fake = built.fake;
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PullRequestGithubService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(PullRequestGithubService);
  });

  describe("readList", () => {
    it("reads every page of a repo-scoped endpoint over REST", () => {
      expect.hasAssertions();

      completeWith(READ_LABELS, { stdout: "[[1,2],[3]]" });

      expect(service.readList("repos/{owner}/{repo}/labels")).toStrictEqual({
        available: true,
        standardError: "",
        standardOutput: "[1,2,3]",
        succeeded: true,
      });
      expect(fake.commands).toStrictEqual([
        `gh api --paginate --slurp ${LABELS_ENDPOINT}`,
      ]);
    });

    it("passes a failed read through untouched", () => {
      expect.hasAssertions();

      completeWith(READ_LABELS, { status: 1, stderr: "HTTP 403" });

      expect(service.readList("repos/{owner}/{repo}/labels")).toStrictEqual({
        available: true,
        standardError: "HTTP 403",
        standardOutput: "",
        succeeded: false,
      });
    });

    it("flattens nothing from a document that is not a list of pages", () => {
      expect.hasAssertions();

      completeWith(READ_LABELS, { stdout: '{"message":"nope"}' });

      expect(
        service.readList("repos/{owner}/{repo}/labels").standardOutput,
      ).toBe("[]");
    });

    it("skips a page that is not a list", () => {
      expect.hasAssertions();

      completeWith(READ_LABELS, { stdout: '[[1],"x",[2]]' });

      expect(
        service.readList("repos/{owner}/{repo}/labels").standardOutput,
      ).toBe("[1,2]");
    });

    it("reports output that is not JSON as a failed read", () => {
      expect.hasAssertions();

      completeWith(READ_LABELS, { stdout: "not json" });

      const result = service.readList("repos/{owner}/{repo}/labels");

      expect(result.succeeded).toBe(false);
      expect(result.standardError).toContain("JSON");
    });
  });

  describe("run", () => {
    it("invokes gh with the arguments it was given", () => {
      expect.hasAssertions();

      completeWith(VIEW, { stdout: "{}" });

      expect(service.run(["pr", "view", "7"])).toStrictEqual({
        available: true,
        standardError: "",
        standardOutput: "{}",
        succeeded: true,
      });
      expect(fake.commands).toStrictEqual(["gh pr view 7"]);
    });

    it("runs gh with the token it was given", async () => {
      const built = await buildTestingModule(PullRequestGithubService, {
        mocks: [ExecutionService],
      });
      const execution = built.mock(ExecutionService);

      vi.mocked(execution.execute).mockReturnValue({
        status: 0,
        stderr: "",
        stdout: "",
        timedOut: false,
      });
      built.instance.run(["api", "graphql"], "token");

      expect(execution.execute).toHaveBeenCalledWith(
        [GITHUB_CLI_BINARY, "api", "graphql"],
        { env: { GH_TOKEN: "token" } },
      );
    });

    it("keeps a notice on standard error out of the captured document", () => {
      expect.hasAssertions();

      completeWith(VIEW, {
        stderr: "A new release of gh\n",
        stdout: '{"a":1}',
      });

      expect(service.run(["pr", "view", "7"])).toStrictEqual({
        available: true,
        standardError: "A new release of gh",
        standardOutput: '{"a":1}',
        succeeded: true,
      });
    });

    it("reports a non-zero exit as a failed call", () => {
      expect.hasAssertions();

      completeWith(VIEW, { status: 1, stderr: "no such pull request" });

      expect(service.run(["pr", "view", "7"]).succeeded).toBe(false);
    });

    it("reports a missing binary as unavailable", () => {
      expect.hasAssertions();

      completeWith(VERSION, {
        failure: { code: "ENOENT", message: "spawnSync gh ENOENT" },
        status: 1,
      });

      expect(service.run(["--version"])).toStrictEqual({
        available: false,
        standardError: "spawnSync gh ENOENT",
        standardOutput: "",
        succeeded: false,
      });
    });

    it("reports a signal death as a failed call, not a missing binary", () => {
      expect.hasAssertions();

      completeWith(VIEW, {
        failure: { message: "terminated by signal SIGTERM" },
        status: 1,
        stderr: "cut short\n",
      });

      expect(service.run(["pr", "view", "7"])).toStrictEqual({
        available: true,
        standardError: "cut short",
        standardOutput: "",
        succeeded: false,
      });
    });
  });

  describe("isAvailable", () => {
    it.each([
      ["true when gh runs", {}, true],
      [
        "false when gh cannot be executed",
        { failure: { code: "ENOENT", message: "ENOENT" }, status: 1 },
        false,
      ],
    ])("is %s", (_description, result, expected) => {
      expect.hasAssertions();

      completeWith(VERSION, result);

      expect(service.isAvailable()).toBe(expected);
    });
  });

  describe("describeFailure", () => {
    it.each([
      [
        "both streams",
        "stderr line",
        "stdout line ",
        "stderr line stdout line",
      ],
      ["standard error alone", "stderr line", "", "stderr line"],
      ["standard output alone", "", "stdout line", "stdout line"],
      ["neither", "", "", "no output"],
    ])("reads %s", (_description, standardError, standardOutput, expected) => {
      expect.hasAssertions();
      expect(
        service.describeFailure({
          available: true,
          standardError,
          standardOutput,
          succeeded: false,
        }),
      ).toBe(expected);
    });
  });
});
