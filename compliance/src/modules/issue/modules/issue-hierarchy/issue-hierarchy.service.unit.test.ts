import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { IssueGithubService } from "../issue-github/issue-github.service";

import { IssueHierarchyService } from "./issue-hierarchy.service";

import type { GithubCliResult } from "../issue-metadata/issue-metadata.types";
import type { IssueNode } from "./issue-hierarchy.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

const REPOSITORY = "https://api.github.com/repos/organizzolini/codebase";

const DEPENDENCIES = {
  mocks: [IssueGithubService],
} satisfies TestingModuleOptions;

/** What `gh` answers when it worked. */
function answer(nodes: readonly IssueNode[] = []): GithubCliResult {
  return {
    available: true,
    standardError: "",
    standardOutput: nodes.map((node) => `${JSON.stringify(node)}\n`).join(""),
    succeeded: true,
  };
}

/** One issue in the tree, open and in Backlog unless told otherwise. */
function issue(
  number: number,
  parent?: number,
  overrides: Partial<IssueNode> = {},
): IssueNode {
  return {
    number,
    parent:
      parent === undefined ? null : `${REPOSITORY}/issues/${String(parent)}`,
    reason: null,
    repository: REPOSITORY,
    state: "open",
    status: "Backlog",
    ...overrides,
  };
}

describe(IssueHierarchyService, () => {
  const closed = { reason: "completed", state: "closed", status: "Done" };
  const failed: GithubCliResult = { ...answer(), succeeded: false };
  let service: IssueHierarchyService;
  let github: IssueGithubService;
  let tree: Map<number, IssueNode>;
  let writes: string[];

  /** Applies one field write to the stored tree, as GitHub would. */
  function write(number: number, fields: readonly string[]): void {
    const node = tree.get(number);
    const reason = fields.find((field) => field.startsWith("state_reason="));
    const status = fields.find((field) => field.startsWith("status="));

    if (node === undefined) {
      return;
    }

    if (reason !== undefined) {
      tree.set(number, {
        ...node,
        reason: reason.slice("state_reason=".length),
        state: "closed",
      });
      writes.push(`close ${String(number)} ${reason}`);
    }

    if (status !== undefined) {
      tree.set(number, { ...node, status: status.slice("status=".length) });
      writes.push(`${status} ${String(number)}`);
    }
  }

  /** Answers the REST calls the service makes from the stored tree. */
  function respond(commandArguments: readonly string[]): GithubCliResult {
    const endpoint = commandArguments.find((word) => word.startsWith("repos/"));
    const match =
      /issues\/(?<number>\d+)(?:\/(?<resource>\w+))?/u.exec(endpoint ?? "")
        ?.groups ?? {};
    const number = Number(match["number"]);
    const nodes = [...tree.values()];

    if (match["resource"] === "comments") {
      writes.push(`comment ${String(number)} ${commandArguments.at(-1) ?? ""}`);

      return answer();
    }

    if (match["resource"] === "sub_issues") {
      return answer(
        nodes.filter((node) => node.parent?.endsWith(`/${String(number)}`)),
      );
    }

    if (commandArguments.includes("PATCH")) {
      write(number, commandArguments);

      return answer();
    }

    return answer(
      match["number"] === undefined
        ? nodes.filter((node) => node.state === "open")
        : nodes.filter((node) => node.number === number),
    );
  }

  /** Stores the issues as the tree GitHub holds. */
  function storeTree(...nodes: readonly IssueNode[]): void {
    tree = new Map(nodes.map((node) => [node.number, node]));
  }

  /** Makes every call whose arguments include the text fail. */
  function failOn(text: string): void {
    vi.mocked(github.run).mockImplementation((words) =>
      words.some((word) => word.includes(text)) ? failed : respond(words),
    );
  }

  beforeAll(async () => {
    const built = await buildTestingModule(IssueHierarchyService, DEPENDENCIES);

    service = built.instance;
    github = built.mock(IssueGithubService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    writes = [];
    vi.mocked(github.describeFailure).mockReturnValue("HTTP 403");
    vi.mocked(github.run).mockImplementation(respond);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      IssueHierarchyService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(IssueHierarchyService);
  });

  describe("moving an issue", () => {
    it("sets its status and starts its waiting ancestors", () => {
      storeTree(issue(1), issue(2, 1), issue(3, 2));

      expect(service.move("3", "In review").failures).toStrictEqual([]);
      expect(writes).toStrictEqual([
        "status=In review 3",
        "status=In progress 2",
        "status=In progress 1",
      ]);
    });

    it("starts no ancestor when it goes back to waiting", () => {
      storeTree(issue(1), issue(2, 1, { status: "In review" }));

      service.move("2", "Todo");

      expect(writes).toStrictEqual(["status=Todo 2"]);
    });

    it.each([
      ["In progress", ["In progress", "In progress", "In review"]],
      ["In review", ["In review", "In review", "In review"]],
      ["Todo", ["Todo", "Todo", "Todo"]],
    ])("brings its open descendants along to %s", (status, expected) => {
      storeTree(
        issue(1),
        issue(2, 1, { status: "Todo" }),
        issue(3, 2, { status: "In progress" }),
        issue(4, 1, { status: "In review" }),
        issue(5, 1, closed),
      );

      expect(service.move("1", status).failures).toStrictEqual([]);
      expect([1, 2, 3, 4, 5].map((id) => tree.get(id)?.status)).toStrictEqual([
        status,
        ...expected,
        "Done",
      ]);
    });

    it("still moves the issue when its sub-issues cannot be read", () => {
      storeTree(issue(1), issue(2, 1));
      failOn("sub_issues");

      expect(service.move("1", "In review").failures).toStrictEqual([
        "❌ Unable to read the sub-issues of issue 1: HTTP 403",
      ]);
      expect(writes).toStrictEqual(["status=In review 1"]);
    });

    it("does not repeat a status the issue has", () => {
      storeTree(issue(1, undefined, { status: "In review" }));

      service.move("1", "In review");

      expect(writes).toStrictEqual([]);
    });

    it("leaves a closed issue alone, since a status would reopen it", () => {
      storeTree(issue(1), issue(2, 1, closed));

      service.move("2", "In review");

      expect(writes).toStrictEqual([]);
    });

    it("reports an issue it cannot read", () => {
      storeTree(issue(1));
      failOn("issues/1");

      expect(service.move("1", "In review").failures).toStrictEqual([
        "❌ Unable to read issue 1: HTTP 403",
      ]);
    });
  });

  describe("a closed issue", () => {
    it("closes every open descendant, naming the issue in a comment", () => {
      storeTree(issue(1, undefined, closed), issue(2, 1), issue(3, 2));

      const outcome = service.repairOne("1");

      expect(outcome.failures).toStrictEqual([]);
      expect(writes).toStrictEqual([
        "close 2 state_reason=completed",
        expect.stringContaining("comment 2 body=Closed because #1"),
        "close 3 state_reason=completed",
        expect.stringContaining("comment 3 body=Closed because #1"),
      ]);
      expect(outcome.lines).toHaveLength(2);
    });

    it.each(["not_planned", "duplicate"])(
      "closes children as not planned under a %s parent",
      (reason) => {
        storeTree(issue(1, undefined, { ...closed, reason }), issue(2, 1));

        service.repairOne("1");

        expect(writes[0]).toBe("close 2 state_reason=not_planned");
      },
    );

    it("reaches through a closed child, with that child's reason", () => {
      storeTree(
        issue(1, undefined, closed),
        issue(2, 1, { ...closed, reason: "not_planned" }),
        issue(3, 2),
      );

      service.repairOne("1");

      expect(writes).toStrictEqual([
        "close 3 state_reason=not_planned",
        expect.stringContaining("Closed because #2"),
      ]);
    });

    it("leaves an issue of another repository alone", () => {
      storeTree(
        issue(1, undefined, closed),
        issue(2, 1, { repository: `${REPOSITORY}-other` }),
      );

      expect(service.repairOne("1").lines).toStrictEqual([]);
      expect(writes).toStrictEqual([]);
    });

    it("changes nothing the second time", () => {
      storeTree(issue(1, undefined, closed), issue(2, 1));
      service.repairOne("1");
      writes = [];

      service.repairOne("1");

      expect(writes).toStrictEqual([]);
    });

    it("does not comment on a child it could not close", () => {
      storeTree(issue(1, undefined, closed), issue(2, 1), issue(3, 2));
      failOn("PATCH");

      expect(service.repairOne("1").failures).toStrictEqual([
        "❌ Unable to close issue 2: HTTP 403",
        "❌ Unable to close issue 3: HTTP 403",
      ]);
      expect(writes).toStrictEqual([]);
    });

    it("reports a comment that could not be left", () => {
      storeTree(issue(1, undefined, closed), issue(2, 1));
      failOn("/comments");

      expect(service.repairOne("1").failures).toStrictEqual([
        "❌ Unable to comment on issue 2: HTTP 403",
      ]);
      expect(tree.get(2)?.state).toBe("closed");
    });

    it("reports sub-issues it could not read", () => {
      storeTree(issue(1, undefined, closed), issue(2, 1));
      failOn("/sub_issues");

      expect(service.repairOne("1").failures).toStrictEqual([
        "❌ Unable to read the sub-issues of issue 1: HTTP 403",
      ]);
    });
  });

  describe("an issue in progress", () => {
    const started = { status: "In progress" };

    it.each(["Draft", "Backlog", "Todo"])(
      "starts every ancestor waiting in %s",
      (status) => {
        storeTree(
          issue(1, undefined, { status }),
          issue(2, 1, { status }),
          issue(3, 2, started),
        );

        const outcome = service.repairOne("3");

        expect(writes).toStrictEqual([
          "status=In progress 2",
          "status=In progress 1",
        ]);
        expect(outcome.lines).toHaveLength(2);
      },
    );

    it("passes over an ancestor in review and starts the one above it", () => {
      storeTree(
        issue(1),
        issue(2, 1, { status: "In review" }),
        issue(3, 2, started),
      );

      service.repairOne("3");

      expect(writes).toStrictEqual(["status=In progress 1"]);
    });

    it("never reopens a closed ancestor, or climbs past it", () => {
      storeTree(issue(1), issue(2, 1, closed), issue(3, 2, started));

      service.repairOne("3");

      expect(writes).toStrictEqual([]);
    });

    it("stops at a parent in another repository", () => {
      storeTree(
        issue(1),
        issue(2, undefined, {
          ...started,
          parent: `${REPOSITORY}-other/issues/1`,
        }),
      );

      service.repairOne("2");

      expect(writes).toStrictEqual([]);
    });

    it("reports an ancestor it could not start", () => {
      storeTree(issue(1), issue(2, 1, started));
      failOn("PATCH");

      expect(service.repairOne("2").failures).toStrictEqual([
        "❌ Unable to start issue 1: HTTP 403",
      ]);
    });

    it("reports an ancestor it could not read", () => {
      storeTree(issue(1), issue(2, 1, started));
      failOn("issues/1");

      expect(service.repairOne("2").failures).toStrictEqual([
        "❌ Unable to read issue 1: HTTP 403",
      ]);
    });
  });

  it("leaves the ancestors of a waiting issue alone", () => {
    storeTree(issue(1), issue(2, 1, { status: "Todo" }));

    expect(service.repairOne("2")).toStrictEqual({ failures: [], lines: [] });
    expect(writes).toStrictEqual([]);
  });

  it("reports an answer it cannot parse", () => {
    vi.mocked(github.run).mockReturnValue({
      ...answer(),
      standardOutput: "{}\n",
    });

    expect(service.repairOne("1").failures).toStrictEqual([
      expect.stringContaining("❌ Unable to read issue 1:"),
    ]);
  });

  it("reports an issue that is not there", () => {
    storeTree();

    expect(service.repairOne("9").failures).toStrictEqual([
      "❌ Unable to read issue 9: GitHub returned nothing",
    ]);
  });

  describe("the sweep", () => {
    it("closes what closed parents left open and starts waiting ancestors", () => {
      storeTree(
        issue(1, undefined, closed),
        issue(2, 1),
        issue(3, 1),
        issue(4),
        issue(5, 4, { status: "In progress" }),
      );

      const outcome = service.repairAll();

      expect(outcome.failures).toStrictEqual([]);
      expect(
        writes.filter((line) => !line.startsWith("comment")),
      ).toStrictEqual([
        "close 2 state_reason=completed",
        "close 3 state_reason=completed",
        "status=In progress 4",
      ]);
    });

    it("says so when every issue is already in step", () => {
      storeTree(issue(1), issue(2, 1));

      expect(service.repairAll()).toStrictEqual({
        failures: [],
        lines: ["✅ Every open issue is in step with its parents"],
      });
    });

    it("does not start the parents of an issue it just closed", () => {
      storeTree(
        issue(1),
        issue(2, 1, closed),
        issue(3, 2, { status: "In progress" }),
      );

      service.repairAll();

      expect(writes).not.toContain("status=In progress 1");
    });

    it("reports when the listing fails", () => {
      vi.mocked(github.run).mockReturnValue(failed);

      expect(service.repairAll().failures).toStrictEqual([
        "❌ Unable to list open issues: HTTP 403",
      ]);
    });
  });
});
