import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";

import {
  ADD_CARD_MUTATION,
  SET_CARD_STATUS_MUTATION,
} from "./project-card.constants";
import { ProjectCardService } from "./project-card.service";

import type { GithubCliResult } from "../../../pull-request/modules/pull-request-github/pull-request-github.types";

describe(ProjectCardService, () => {
  let service: ProjectCardService;
  let github: PullRequestGithubService;

  /** One successful `gh` result holding this document. */
  const respond = (document: unknown): GithubCliResult => ({
    available: true,
    standardError: "",
    standardOutput: JSON.stringify(document),
    succeeded: true,
  });

  /** The project, offering these Status options. */
  const project = (...names: string[]): GithubCliResult =>
    respond({
      data: {
        organization: {
          projectV2: {
            field: {
              id: "FIELD",
              options: names.map((name) => ({ id: `option ${name}`, name })),
            },
            id: "PROJECT",
          },
        },
      },
    });

  beforeEach(async () => {
    const built = await buildTestingModule(ProjectCardService, {
      mocks: [PullRequestGithubService],
      providers: [ExecutionService],
    });

    service = built.instance;
    github = built.mock(PullRequestGithubService);
    vi.mocked(github.describeFailure).mockReturnValue("HTTP 403");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectCardService, {
      mocks: [PullRequestGithubService],
      providers: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(ProjectCardService);
  });

  it.each([undefined, ""])("skips the card when the token is %o", (token) => {
    expect(service.set("PR_1", "In review", token)).toStrictEqual({
      failures: [],
      lines: ["⏭️ Project card skipped: PROJECT_TOKEN is not set"],
    });
    expect(github.run).not.toHaveBeenCalled();
  });

  it("sets the option whose name matches in any casing, with the token", () => {
    vi.mocked(github.run)
      .mockReturnValueOnce(project("Todo", "In Review"))
      .mockReturnValueOnce(
        respond({ data: { addProjectV2ItemById: { item: { id: "CARD" } } } }),
      )
      .mockReturnValueOnce(respond({}));

    expect(service.set("PR_1", "In review", "token")).toStrictEqual({
      failures: [],
      lines: ["✅ Moved the project card to In review"],
    });
    expect(github.run).toHaveBeenNthCalledWith(
      2,
      expect.arrayContaining([`query=${ADD_CARD_MUTATION}`, "content=PR_1"]),
      "token",
    );
    expect(github.run).toHaveBeenNthCalledWith(
      3,
      expect.arrayContaining([
        `query=${SET_CARD_STATUS_MUTATION}`,
        "project=PROJECT",
        "item=CARD",
        "field=FIELD",
        "option=option In Review",
      ]),
      "token",
    );
  });

  it("reports a project without the option, and adds no card", () => {
    vi.mocked(github.run).mockReturnValue(project("Todo"));

    expect(service.set("PR_1", "In review", "token").failures).toStrictEqual([
      '❌ Unable to move the project card: the project\'s Status has no "In review" option',
    ]);
    expect(github.run).toHaveBeenCalledTimes(1);
  });

  it("reports a request GitHub refuses", () => {
    vi.mocked(github.run).mockReturnValue({
      ...respond({}),
      succeeded: false,
    });

    expect(service.set("PR_1", "In review", "token").failures).toStrictEqual([
      "❌ Unable to move the project card: HTTP 403",
    ]);
  });
});
