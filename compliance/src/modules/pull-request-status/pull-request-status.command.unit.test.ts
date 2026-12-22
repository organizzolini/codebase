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

import { PullRequestBodyLinksService } from "../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestContextService } from "../pull-request/modules/pull-request-context/pull-request-context.service";
import { PullRequestGithubService } from "../pull-request/modules/pull-request-github/pull-request-github.service";
import { PullRequestReportService } from "../pull-request/pull-request-report.service";

import { IssueStatusService } from "./modules/issue-status/issue-status.service";
import { ProjectCardService } from "./modules/project-card/project-card.service";
import { PullRequestReadinessService } from "./modules/pull-request-readiness/pull-request-readiness.service";
import { PullRequestStatusCommand } from "./pull-request-status.command";
import { PullRequestStatusModule } from "./pull-request-status.module";

import type { PullRequestReadiness } from "./modules/pull-request-readiness/pull-request-readiness.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What PullRequestStatusCommand is built with. */
const DEPENDENCIES = {
  mocks: [
    IssueStatusService,
    ProjectCardService,
    PullRequestGithubService,
    PullRequestReadinessService,
  ],
  providers: [
    PullRequestBodyLinksService,
    PullRequestContextService,
    PullRequestReportService,
  ],
} satisfies TestingModuleOptions;

const readiness: PullRequestReadiness = {
  body: "- Closes #7\n- Closes #8",
  nodeId: "PR_1",
  reason: "every check passed",
  status: "In review",
};

describe(PullRequestStatusCommand, () => {
  let command: PullRequestStatusCommand;
  let issues: IssueStatusService;
  let card: ProjectCardService;
  let readinessService: PullRequestReadinessService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      PullRequestStatusCommand,
      DEPENDENCIES,
    );

    command = built.instance;
    issues = built.mock(IssueStatusService);
    card = built.mock(ProjectCardService);
    readinessService = built.mock(PullRequestReadinessService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockProcessExit();
    overrideEnvironment({
      GITHUB_EVENT_NAME: "pull_request",
      GITHUB_STEP_SUMMARY: undefined,
      PROJECT_TOKEN: "token",
      PULL_REQUEST_NUMBER: "12",
    });
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.mocked(readinessService.evaluate).mockResolvedValue({
      ok: true,
      value: readiness,
    });
    vi.mocked(issues.set).mockReturnValue({ failures: [], lines: ["issues"] });
    vi.mocked(card.set).mockReturnValue({ failures: [], lines: ["card"] });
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

  it("moves the closed issues and the card of the event's pull request", async () => {
    await command.run([]);

    expect(readinessService.evaluate).toHaveBeenCalledWith("12");
    expect(issues.set).toHaveBeenCalledWith([7, 8], "In review");
    expect(card.set).toHaveBeenCalledWith("PR_1", "In review", "token");
    expect(process.exit).not.toHaveBeenCalled();
  });

  it("only reports without the write argument", async () => {
    await command.run(["12"]);

    expect(issues.set).not.toHaveBeenCalled();
    expect(card.set).not.toHaveBeenCalled();
    expect(console.info).toHaveBeenCalledWith(
      "ℹ️ Pull request 12: In review, since every check passed",
    );
  });

  it("sets nothing when no status was earned", async () => {
    vi.mocked(readinessService.evaluate).mockResolvedValue({
      ok: true,
      value: { ...readiness, reason: "it is closed", status: undefined },
    });

    await command.run([]);

    expect(issues.set).not.toHaveBeenCalled();
    expect(console.info).toHaveBeenCalledWith(
      "ℹ️ Pull request 12: no status to set, since it is closed",
    );
  });

  it("still moves the card, then exits 1, when an issue fails", async () => {
    vi.mocked(issues.set).mockReturnValue({ failures: ["bad"], lines: [] });

    await expect(command.run([])).rejects.toThrow("process.exit:1");
    expect(card.set).toHaveBeenCalledTimes(1);
  });

  it("exits 1 before any write on an unusable number", async () => {
    await expect(command.run(["twelve"])).rejects.toThrow("process.exit:1");
    expect(readinessService.evaluate).not.toHaveBeenCalled();
  });

  it("exits 1 before any write when the pull request cannot be evaluated", async () => {
    vi.mocked(readinessService.evaluate).mockResolvedValue({
      failure: "no",
      ok: false,
    });

    await expect(command.run([])).rejects.toThrow("process.exit:1");
    expect(issues.set).not.toHaveBeenCalled();
  });
});
