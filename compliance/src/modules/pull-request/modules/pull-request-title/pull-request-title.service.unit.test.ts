import { beforeEach, describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import {
  buildProcessesTestingModule,
  type createProcessesFake,
} from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { COMMITLINT_ARGUMENTS } from "./pull-request-title.constants";
import { PullRequestTitleService } from "./pull-request-title.service";

import type { Command, ExecutionResult } from "@codebase/processes";

type ProcessesFake = ReturnType<typeof createProcessesFake>;

const COMMITLINT: Command = ["npx", ...COMMITLINT_ARGUMENTS];

describe(PullRequestTitleService, () => {
  let fake: ProcessesFake;
  let service: PullRequestTitleService;

  /** Makes commitlint complete like this. */
  const completeWith = (result: Partial<ExecutionResult>): void => {
    fake.script(COMMITLINT, result);
  };

  beforeEach(async () => {
    const built = await buildProcessesTestingModule(PullRequestTitleService);

    fake = built.fake;
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PullRequestTitleService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(PullRequestTitleService);
  });

  it("runs commitlint with the repository config", () => {
    service.check("feat: add");

    expect(fake.commands).toStrictEqual([
      "npx commitlint --config configuration/repository/commitlint.config.ts",
    ]);
  });

  it("hands the title to commitlint as its standard input", () => {
    service.check("feat(scope): add");

    expect(fake.calls).toStrictEqual([
      { command: COMMITLINT, options: { input: "feat(scope): add" } },
    ]);
  });

  it("passes a title commitlint accepts", () => {
    completeWith({ status: 0 });

    expect(service.check("feat: add")).toStrictEqual([]);
  });

  it("reports commitlint being unable to run", () => {
    completeWith({
      failure: { code: "ENOENT", message: "missing" },
      status: 1,
    });

    expect(service.check("feat: add")[0]).toContain("missing");
  });

  it("returns each non-empty commitlint line", () => {
    completeWith({ status: 1, stderr: " second \n", stdout: "first\n\n" });

    expect(service.check("bad")).toStrictEqual(["first", "second"]);
  });

  it("falls back to a generic failure when commitlint says nothing", () => {
    completeWith({ status: 1 });

    expect(service.check("bad")[0]).toContain("Conventional Commits");
  });

  it("passes a title that names three scopes", () => {
    completeWith({ status: 0 });

    expect(service.check("feat(a,b,c): ✨ add")).toStrictEqual([]);
  });

  it("fails a title that names four scopes, even when commitlint passes", () => {
    completeWith({ status: 0 });

    const [message] = service.check("feat(a,b,c,d): ✨ add");

    expect(message).toContain("4 scopes (a, b, c, d)");
  });

  it("counts a breaking-change title's scopes too", () => {
    completeWith({ status: 0 });

    expect(service.check("feat(a,b,c,d)!: ✨ add")).toHaveLength(1);
  });

  it("reports commitlint and the scope count together", () => {
    completeWith({ status: 1, stdout: "too long" });

    expect(service.check("feat(a,b,c,d): ✨ add")).toHaveLength(2);
  });

  it("does not count a title with no scope", () => {
    completeWith({ status: 0 });

    expect(service.check("feat: ✨ add")).toStrictEqual([]);
  });

  it("reads a signal death as commitlint output, not a missing binary", () => {
    completeWith({
      failure: { message: "terminated by signal SIGTERM" },
      status: 1,
      stdout: "partial",
    });

    expect(service.check("bad")).toStrictEqual(["partial"]);
  });
});
