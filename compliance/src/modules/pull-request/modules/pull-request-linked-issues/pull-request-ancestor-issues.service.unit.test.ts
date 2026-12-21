import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { IssueMetadataService } from "../../../issue/modules/issue-metadata/issue-metadata.service";
import { PullRequestBodyLinksService } from "../pull-request-body/pull-request-body-links.service";
import { PullRequestGithubService } from "../pull-request-github/pull-request-github.service";

import { PullRequestDescendantIssuesService } from "./modules/pull-request-descendant-issues/pull-request-descendant-issues.service";
import { PullRequestAncestorIssuesService } from "./pull-request-ancestor-issues.service";
import { ISSUE_DOCUMENT_QUERY } from "./pull-request-linked-issues.constants";

import type { PullRequestContext } from "../pull-request-context/pull-request-context.types";
import type { GithubCliResult } from "../pull-request-github/pull-request-github.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

const context: PullRequestContext = {
  assignees: [],
  author: "someone",
  body: "Closes #5",
  draft: false,
  labels: [],
  number: 12,
  title: "feat: add",
};

function succeeded(standardOutput: string): GithubCliResult {
  return {
    available: true,
    standardError: "",
    standardOutput,
    succeeded: true,
  };
}

/** The repo-scoped REST endpoint one issue is read from. */
const ISSUE_ENDPOINT_PATTERN =
  /^repos\/\{owner\}\/\{repo\}\/issues\/(?<number>\d+)$/u;

const failed: GithubCliResult = {
  available: true,
  standardError: "",
  standardOutput: "",
  succeeded: false,
};

/** What PullRequestAncestorIssuesService is built with. */
const DEPENDENCIES = {
  mocks: [
    IssueMetadataService,
    PullRequestDescendantIssuesService,
    PullRequestGithubService,
    PullRequestBodyLinksService,
  ],
} satisfies TestingModuleOptions;

describe(PullRequestAncestorIssuesService, () => {
  let service: PullRequestAncestorIssuesService;
  let github: PullRequestGithubService;
  let children: PullRequestDescendantIssuesService;
  let links: PullRequestBodyLinksService;
  let metadata: IssueMetadataService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      PullRequestAncestorIssuesService,
      DEPENDENCIES,
    );

    service = built.instance;
    github = built.mock(PullRequestGithubService);
    children = built.mock(PullRequestDescendantIssuesService);
    links = built.mock(PullRequestBodyLinksService);
    metadata = built.mock(IssueMetadataService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(github.describeFailure).mockReturnValue("HTTP 500");
    vi.mocked(metadata.extractParentIssueNumber).mockReturnValue(undefined);
    vi.mocked(children.collect).mockReturnValue({ ok: true, value: [] });
  });

  /** Names the issues the description closes, and answers `gh api` by issue. */
  function stubGithub(options: {
    readonly linked: readonly number[];
    readonly parents?: Record<string, null | number>;
    readonly update?: GithubCliResult;
  }): void {
    vi.mocked(links.extractClosingIssueNumbers).mockReturnValue([
      ...options.linked,
    ]);
    vi.mocked(github.run).mockImplementation((arguments_) => {
      const issue = ISSUE_ENDPOINT_PATTERN.exec(arguments_[1] ?? "")?.groups?.[
        "number"
      ];

      if (issue === undefined) {
        return options.update ?? succeeded("{}");
      }

      const parent = options.parents?.[issue] ?? null;

      return succeeded(
        JSON.stringify({
          body: "",
          parent: parent === null ? null : { number: parent },
        }),
      );
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PullRequestAncestorIssuesService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(PullRequestAncestorIssuesService);
  });

  it("reads the closed issues from the description, not from GitHub", () => {
    stubGithub({ linked: [] });

    service.link(context);

    expect(links.extractClosingIssueNumbers).toHaveBeenCalledWith(context.body);
    expect(github.run).not.toHaveBeenCalled();
  });

  it("reads each parent through the repo-scoped REST issue endpoint", () => {
    stubGithub({ linked: [5], parents: { "5": 3 } });
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("new body");

    service.link(context);

    expect(github.run).toHaveBeenCalledWith([
      "api",
      "repos/{owner}/{repo}/issues/5",
      "--jq",
      ISSUE_DOCUMENT_QUERY,
    ]);
  });

  it("does nothing when no issue is linked", () => {
    stubGithub({ linked: [] });

    expect(service.link(context).outcome).toStrictEqual({
      failures: [],
      lines: ["ℹ️ No linked issues; no ancestor references to add"],
    });
  });

  it("adds every ancestor of the linked issues and writes the body", () => {
    stubGithub({ linked: [5], parents: { "3": 1, "5": 3 } });
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("new body");

    const result = service.link(context);

    expect(links.addRelatedIssueReferences).toHaveBeenCalledWith(
      "Closes #5",
      [3, 1],
    );
    expect(result.body).toBe("new body");
    expect(result.outcome.lines[0]).toContain("#3, #1");
  });

  it("closes the open descendants of the linked issues", () => {
    stubGithub({ linked: [5], parents: { "5": 3 } });
    vi.mocked(children.collect).mockReturnValue({ ok: true, value: [8, 9] });
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("new body");

    const result = service.link(context);

    expect(links.addRelatedIssueReferences).toHaveBeenLastCalledWith(
      "new body",
      [8, 9],
      "Closes",
    );
    expect(result.outcome.lines).toStrictEqual([
      "✅ Added ancestor issue references: #3",
      "✅ Added closing descendant issue references: #8, #9",
    ]);
  });

  it("reports only descendants when the linked issues have no ancestors", () => {
    stubGithub({ linked: [5] });
    vi.mocked(children.collect).mockReturnValue({ ok: true, value: [8] });
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("new body");

    expect(service.link(context).outcome.lines).toStrictEqual([
      "✅ Added closing descendant issue references: #8",
    ]);
  });

  it("collects a shared ancestor once across several linked issues", () => {
    stubGithub({ linked: [5, 6], parents: { "3": 1, "5": 3, "6": 3 } });
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("new body");

    service.link(context);

    expect(links.addRelatedIssueReferences).toHaveBeenCalledWith(
      "Closes #5",
      [3, 1],
    );
  });

  it("fails when the descendants cannot be read", () => {
    stubGithub({ linked: [5] });
    vi.mocked(children.collect).mockReturnValue({
      failure: "❌ nope",
      ok: false,
    });

    expect(service.link(context).outcome.failures).toStrictEqual(["❌ nope"]);
  });

  it("falls back to the parent named in the issue body", () => {
    stubGithub({ linked: [5] });
    vi.mocked(metadata.extractParentIssueNumber).mockReturnValueOnce(3);
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("new body");

    expect(service.link(context).outcome.lines[0]).toContain("#3");
  });

  it("stops climbing at a cycle", () => {
    stubGithub({ linked: [5], parents: { "3": 5, "5": 3 } });
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("Closes #5");

    expect(service.link(context).outcome.failures).toStrictEqual([]);
  });

  it("says so when the references are already present", () => {
    stubGithub({ linked: [5], parents: { "5": 3 } });
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("Closes #5");

    expect(service.link(context).outcome.lines).toStrictEqual([
      "✅ Ancestor issue references are already present",
    ]);
  });

  it("fails when the references cannot be added", () => {
    stubGithub({ linked: [5], parents: { "5": 3 } });
    vi.mocked(links.addRelatedIssueReferences).mockImplementation(() => {
      throw new Error("bad body");
    });

    expect(service.link(context).outcome.failures[0]).toContain("bad body");
  });

  it("fails when the references throw a non-error", () => {
    const thrown: unknown = "bad text";

    stubGithub({ linked: [5], parents: { "5": 3 } });
    vi.mocked(links.addRelatedIssueReferences).mockImplementation(() => {
      throw thrown;
    });

    expect(service.link(context).outcome.failures[0]).toContain("bad text");
  });

  it("fails when the description cannot be updated", () => {
    stubGithub({ linked: [5], parents: { "5": 3 }, update: failed });
    vi.mocked(links.addRelatedIssueReferences).mockReturnValue("new body");

    const result = service.link(context);

    expect(result.body).toBe("Closes #5");
    expect(result.outcome.failures[0]).toContain("Unable to update");
  });

  it("fails when a parent cannot be read", () => {
    stubGithub({ linked: [5] });
    vi.mocked(github.run).mockReturnValue(failed);

    expect(service.link(context).outcome.failures[0]).toContain(
      "Unable to read issue 5",
    );
  });

  it("verifies a pull request that links its whole hierarchy", () => {
    stubGithub({ linked: [5], parents: { "5": 3 } });
    vi.mocked(children.collect).mockReturnValue({ ok: true, value: [5] });

    expect(
      service.verify({ ...context, body: "Related to #3" }).failures,
    ).toStrictEqual([]);
  });

  it("fails verification when an ancestor is not mentioned", () => {
    stubGithub({ linked: [5], parents: { "5": 3 } });

    expect(service.verify(context).failures[0]).toContain(
      "Ancestor issues are not referenced in the description: #3",
    );
  });

  it("fails verification when the ancestors cannot be read", () => {
    stubGithub({ linked: [5] });
    vi.mocked(github.run).mockReturnValue(failed);

    expect(service.verify(context).failures[0]).toContain(
      "Unable to read issue 5",
    );
  });

  it("exempts draft and automated pull requests from verification", () => {
    stubGithub({ linked: [5] });
    vi.mocked(children.collect).mockReturnValue({ ok: true, value: [8] });

    expect(service.verify({ ...context, draft: true }).failures).toStrictEqual(
      [],
    );
    expect(
      service.verify({ ...context, author: "dependabot[bot]" }).failures,
    ).toStrictEqual([]);
    expect(
      service.verify({ ...context, author: "github-actions[bot]" }).failures,
    ).toStrictEqual([]);
  });
});
