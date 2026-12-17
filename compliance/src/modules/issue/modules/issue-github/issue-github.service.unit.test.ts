import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import {
  buildProcessesTestingModule,
  type createProcessesFake,
} from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  OPEN_ISSUES_ENDPOINT,
  OPEN_ISSUES_QUERY,
} from "../issue-assigning/issue-assignees.constants";
import {
  ISSUE_FIELD_NAMES_QUERY,
  OPEN_ISSUE_FIELDS_QUERY,
} from "../issue-fields/issue-fields.constants";
import { GITHUB_CLI_BINARY } from "../issue-metadata/issue-metadata.constants";

import { IssueGithubService } from "./issue-github.service";

import type { Command, ExecutionResult } from "@codebase/processes";

type ProcessesFake = ReturnType<typeof createProcessesFake>;

const VIEW: Command = [GITHUB_CLI_BINARY, "issue", "view", "7"];
const VERSION: Command = [GITHUB_CLI_BINARY, "--version"];
const LIST_ISSUES: Command = [
  GITHUB_CLI_BINARY,
  "issue",
  "list",
  "--state",
  "open",
  "--limit",
  "500",
  "--json",
  "number,title,body,labels,issueType,parent",
];
const LIST_FIELDS: Command = [
  GITHUB_CLI_BINARY,
  "api",
  "--paginate",
  OPEN_ISSUES_ENDPOINT,
  "--jq",
  OPEN_ISSUE_FIELDS_QUERY,
];
const LIST_UNASSIGNED: Command = [
  GITHUB_CLI_BINARY,
  "api",
  "--paginate",
  OPEN_ISSUES_ENDPOINT,
  "--jq",
  OPEN_ISSUES_QUERY,
];
const READ_FIELDS: Command = [
  GITHUB_CLI_BINARY,
  "api",
  "repos/{owner}/{repo}/issues/7",
  "--jq",
  ISSUE_FIELD_NAMES_QUERY,
];

describe(IssueGithubService, () => {
  let fake: ProcessesFake;
  let service: IssueGithubService;

  /** Makes the next run of this command complete like this. */
  const completeWith = (
    command: Command,
    result: Partial<ExecutionResult>,
  ): void => {
    fake.script(command, result);
  };

  beforeEach(async () => {
    vi.restoreAllMocks();

    const built = await buildProcessesTestingModule(IssueGithubService);

    fake = built.fake;
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(IssueGithubService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(IssueGithubService);
  });

  describe("run", () => {
    it("invokes gh with the arguments it was given", () => {
      expect.hasAssertions();

      completeWith(VIEW, { stdout: "{}" });

      expect(service.run(["issue", "view", "7"])).toStrictEqual({
        available: true,
        standardError: "",
        standardOutput: "{}",
        succeeded: true,
      });
      expect(fake.commands).toStrictEqual(["gh issue view 7"]);
    });

    it("keeps a notice on standard error out of the captured document", () => {
      expect.hasAssertions();

      completeWith(VIEW, {
        stderr: "A new release of gh\n",
        stdout: '{"a":1}',
      });

      expect(service.run(["issue", "view", "7"])).toStrictEqual({
        available: true,
        standardError: "A new release of gh",
        standardOutput: '{"a":1}',
        succeeded: true,
      });
    });

    it("reports a non-zero exit as a failed call", () => {
      expect.hasAssertions();

      completeWith(VIEW, { status: 1, stderr: "no such issue" });

      expect(service.run(["issue", "view", "7"]).succeeded).toBe(false);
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

      expect(service.run(["issue", "view", "7"])).toStrictEqual({
        available: true,
        standardError: "cut short",
        standardOutput: "",
        succeeded: false,
      });
    });
  });

  describe("listOpenIssues", () => {
    it("returns parsed open issues when gh succeeds", () => {
      expect.hasAssertions();

      const sampleIssues = [
        {
          body: "Part of #100",
          labels: [{ name: "type:feat" }],
          number: 101,
          title: "feat(auth): add login",
        },
      ];
      completeWith(LIST_ISSUES, {
        stdout: JSON.stringify([
          ...sampleIssues,
          { ...sampleIssues[0], number: 102 },
        ]),
      });
      completeWith(LIST_FIELDS, {
        stdout: '{"fieldNames":["Priority"],"number":101}\n',
      });

      expect(service.listOpenIssues()).toStrictEqual({
        issues: [
          { ...sampleIssues[0], fieldNames: ["Priority"] },
          { ...sampleIssues[0], number: 102 },
        ],
        success: true,
      });
      expect(fake.commands).toStrictEqual([
        `gh ${LIST_ISSUES.slice(1).join(" ")}`,
        `gh ${LIST_FIELDS.slice(1).join(" ")}`,
      ]);
    });

    it("returns error when the field listing fails", () => {
      expect.hasAssertions();

      completeWith(LIST_ISSUES, { stdout: "[]" });
      completeWith(LIST_FIELDS, { status: 1, stderr: "HTTP 502" });

      expect(service.listOpenIssues()).toStrictEqual({
        error: "HTTP 502",
        success: false,
      });
    });

    it("returns error when the field listing does not parse", () => {
      expect.hasAssertions();

      completeWith(LIST_ISSUES, { stdout: "[]" });
      completeWith(LIST_FIELDS, { stdout: '{"number":"one"}\n' });

      expect(service.listOpenIssues().error).toContain(
        "Unable to parse the open issue fields",
      );
    });

    it("returns error when gh fails", () => {
      expect.hasAssertions();

      completeWith(LIST_ISSUES, { status: 1, stderr: "auth required" });

      expect(service.listOpenIssues()).toStrictEqual({
        error: "auth required",
        success: false,
      });
    });

    it("returns error when json output is invalid", () => {
      expect.hasAssertions();

      completeWith(LIST_ISSUES, { stdout: "not valid json" });

      const result = service.listOpenIssues();

      expect(result.success).toBe(false);
      expect(result.error).toContain("Unable to parse gh issue list output");
    });

    it("returns error when JSON parsing throws a non-Error object", () => {
      expect.hasAssertions();

      completeWith(LIST_ISSUES, { stdout: "{}" });
      vi.spyOn(JSON, "parse").mockImplementationOnce(() => {
        throw new Error("string-error");
      });

      const result = service.listOpenIssues();

      expect(result.success).toBe(false);
      expect(result.error).toContain("string-error");
    });
  });

  describe("readFieldNames", () => {
    it("reads the names of the filled issue fields", () => {
      expect.hasAssertions();

      completeWith(READ_FIELDS, { stdout: '["Priority","Effort"]' });

      expect(service.readFieldNames("7")).toStrictEqual({
        fieldNames: ["Priority", "Effort"],
        success: true,
      });
      expect(fake.commands).toStrictEqual([
        `gh ${READ_FIELDS.slice(1).join(" ")}`,
      ]);
    });

    it("returns gh failures to the caller", () => {
      expect.hasAssertions();

      completeWith(READ_FIELDS, { status: 1, stderr: "HTTP 404" });

      expect(service.readFieldNames("7")).toStrictEqual({
        error: "HTTP 404",
        success: false,
      });
    });

    it("returns error when the fields do not parse", () => {
      expect.hasAssertions();

      completeWith(READ_FIELDS, { stdout: "[1]" });

      expect(service.readFieldNames("7").error).toContain(
        "Unable to parse the issue fields",
      );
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

  describe("addLabel and assignIssue", () => {
    it("adds a label to an issue", () => {
      expect.hasAssertions();

      expect(service.addLabel("17", "type:feat")).toMatchObject({
        succeeded: true,
      });
      expect(fake.commands).toStrictEqual([
        "gh issue edit 17 --add-label type:feat",
      ]);
    });

    it("assigns an issue to the repository owner", () => {
      expect.hasAssertions();

      expect(service.assignIssue("17")).toMatchObject({ succeeded: true });
      expect(fake.commands).toStrictEqual([
        "gh issue edit 17 --add-assignee JimmyPaolini",
      ]);
    });
  });

  describe("listUnassignedOpenIssueNumbers", () => {
    it("finds unassigned issues across every page and excludes pull requests", () => {
      expect.hasAssertions();

      completeWith(LIST_UNASSIGNED, {
        stdout: [
          JSON.stringify([
            { assignees: [], number: 17, pull_request: null },
            {
              assignees: [{ login: "JimmyPaolini" }],
              number: 18,
              pull_request: null,
            },
          ]),
          JSON.stringify([
            { assignees: [], number: 20 },
            { assignees: [], number: 19, pull_request: { url: "u" } },
          ]),
        ].join("\n"),
      });

      expect(service.listUnassignedOpenIssueNumbers()).toStrictEqual({
        issueNumbers: [17, 20],
        success: true,
      });
      expect(fake.commands).toStrictEqual([
        `gh ${LIST_UNASSIGNED.slice(1).join(" ")}`,
      ]);
    });

    it("returns GitHub CLI failures to the caller", () => {
      expect.hasAssertions();

      completeWith(LIST_UNASSIGNED, {
        status: 1,
        stderr: "authentication required",
      });

      expect(service.listUnassignedOpenIssueNumbers()).toStrictEqual({
        error: "authentication required",
        success: false,
      });
    });

    it.each([
      ["malformed JSON", "not-json"],
      ["invalid data", JSON.stringify([{ assignees: [], number: 0 }])],
    ])("reports %s as a failed listing", (_name, stdout) => {
      expect.hasAssertions();

      completeWith(LIST_UNASSIGNED, { stdout });

      const result = service.listUnassignedOpenIssueNumbers();

      expect(result.success ? undefined : result.error).toContain(
        "Unable to parse gh api output",
      );
    });
  });
});
