import { Injectable } from "@nestjs/common";

import { OPEN_ISSUES_ENDPOINT } from "../issue-github/issue-github.constants";
import { IssueGithubService } from "../issue-github/issue-github.service";

import {
  COMPLETED_REASON,
  DESCENDANT_STATUSES,
  ISSUE_NODE_QUERY,
  ISSUE_NODES_QUERY,
  issueNodeSchema,
  NOT_PLANNED_REASON,
  STARTED_STATUS,
  WAITING_STATUSES,
} from "./issue-hierarchy.constants";

import type { IssueOutcome } from "../../issue.types";
import type {
  IssueNode,
  IssueNodeResult,
  IssueNodesResult,
  IssueWrite,
  OpenDescendant,
  OpenDescendants,
} from "./issue-hierarchy.types";

/**
 * Keeps parent and child issues in step: a closed issue closes what is open
 * beneath it, and an issue in progress starts the ancestors still waiting.
 *
 * Each repair walks the whole tree itself, because a write made with a
 * workflow's token triggers no further run.
 */
@Injectable()
export class IssueHierarchyService {
  // 🏗 Dependency Injection

  constructor(private readonly issueGithubService: IssueGithubService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Closes one issue, for the reason its closed ancestor gives. */
  private close(node: IssueNode, cause: IssueNode): IssueOutcome {
    const number = String(node.number);
    const reason =
      cause.reason === COMPLETED_REASON ? COMPLETED_REASON : NOT_PLANNED_REASON;

    return this.write({
      action: `close issue ${number}`,
      done: `Closed issue ${number} as ${reason}, under closed issue ${String(cause.number)}`,
      endpoint: `repos/{owner}/{repo}/issues/${number}`,
      fields: ["state=closed", `state_reason=${reason}`],
      method: "PATCH",
    });
  }

  /** Closes every open descendant of a closed issue. */
  private closeDescendants(root: IssueNode): IssueOutcome {
    const { descendants, failures } = this.findOpenDescendants(root);
    const outcomes = failures.map((failure) => this.fail(failure));

    for (const { cause, node } of descendants) {
      const closing = this.close(node, cause);

      outcomes.push(closing);

      if (closing.failures.length === 0) {
        outcomes.push(this.explain(node, cause));
      }
    }

    return this.merge(outcomes);
  }

  /** Says on a closed issue why it closed, and how to bring it back. */
  private explain(node: IssueNode, cause: IssueNode): IssueOutcome {
    const number = String(node.number);
    const ancestor = `#${String(cause.number)}`;

    return this.write({
      action: `comment on issue ${number}`,
      endpoint: `repos/{owner}/{repo}/issues/${number}/comments`,
      fields: [
        `body=Closed because ${ancestor}, above it in the issue tree, is closed. To bring this back, reopen ${ancestor} first: the daily check closes any open issue under a closed one.`,
      ],
      method: "POST",
    });
  }

  /** An outcome that is one failure. */
  private fail(failure: string): IssueOutcome {
    return { failures: [failure], lines: [failure] };
  }

  /**
   * Every open issue beneath a closed one, nearest first. Below a child that
   * is itself closed, that child is the cause.
   */
  private findOpenDescendants(root: IssueNode): OpenDescendants {
    const failures: string[] = [];
    const visited = new Set([root.number]);
    const queue: OpenDescendant[] = [{ cause: root, node: root }];

    for (const { cause, node } of queue) {
      const children = this.read(
        `repos/{owner}/{repo}/issues/${String(node.number)}/sub_issues?per_page=100`,
        ISSUE_NODES_QUERY,
        `read the sub-issues of issue ${String(node.number)}`,
      );

      if (!children.ok) {
        failures.push(children.failure);
        continue;
      }

      const found = children.nodes
        .filter(
          (child) =>
            child.repository === root.repository && !visited.has(child.number),
        )
        .map((child) => ({
          cause: child.state === "open" ? cause : child,
          node: child,
        }));

      queue.push(...found);

      for (const child of found) {
        visited.add(child.node.number);
      }
    }

    return {
      descendants: queue.filter(({ node }) => node.state === "open"),
      failures,
    };
  }

  /** The issues to repair: closed parents of open issues, then started ones. */
  private findRepairs(open: readonly IssueNode[]): readonly string[] {
    const numbers = new Set(open.map((node) => String(node.number)));
    const parents = open
      .map((node) => this.parentNumber(node))
      .filter((parent) => parent !== undefined)
      .filter((parent) => !numbers.has(parent));
    const started = open
      .filter((node) => node.status === STARTED_STATUS)
      .map((node) => String(node.number));

    return [...new Set([...parents, ...started])];
  }

  /** Several outcomes as one. */
  private merge(outcomes: readonly IssueOutcome[]): IssueOutcome {
    return {
      failures: outcomes.flatMap((outcome) => outcome.failures),
      lines: outcomes.flatMap((outcome) => outcome.lines),
    };
  }

  /** The parent's number, when it is in the same repository. */
  private parentNumber(node: IssueNode): string | undefined {
    const prefix = `${node.repository}/issues/`;

    return node.parent?.startsWith(prefix)
      ? node.parent.slice(prefix.length)
      : undefined;
  }

  /** Reads issues, one JSON document per line. */
  private read(
    endpoint: string,
    query: string,
    action: string,
  ): IssueNodesResult {
    const result = this.issueGithubService.run([
      "api",
      "--paginate",
      endpoint,
      "--jq",
      query,
    ]);

    if (!result.succeeded) {
      return {
        failure: `❌ Unable to ${action}: ${this.issueGithubService.describeFailure(result)}`,
        ok: false,
      };
    }

    try {
      return {
        nodes: result.standardOutput
          .split("\n")
          .filter(Boolean)
          .map((line) => issueNodeSchema.parse(JSON.parse(line))),
        ok: true,
      };
    } catch (error) {
      return {
        failure: `❌ Unable to ${action}: ${String(error)}`,
        ok: false,
      };
    }
  }

  /** Reads one issue. */
  private readOne(issueNumber: string): IssueNodeResult {
    const action = `read issue ${issueNumber}`;
    const result = this.read(
      `repos/{owner}/{repo}/issues/${issueNumber}`,
      ISSUE_NODE_QUERY,
      action,
    );

    if (!result.ok) {
      return result;
    }

    const [node] = result.nodes;

    return node === undefined
      ? {
          failure: `❌ Unable to ${action}: GitHub returned nothing`,
          ok: false,
        }
      : { node, ok: true };
  }

  /** Gives one issue a status. */
  private setStatus(node: IssueNode, status: string): IssueOutcome {
    const number = String(node.number);

    return this.write({
      action: `move issue ${number}`,
      done: `Moved issue ${number} to ${status}`,
      endpoint: `repos/{owner}/{repo}/issues/${number}`,
      fields: [`status=${status}`],
      method: "PATCH",
    });
  }

  /** Starts every waiting ancestor, up to the first closed one. */
  private startAncestors(node: IssueNode): IssueOutcome {
    const outcomes: IssueOutcome[] = [];
    const visited = new Set([String(node.number)]);
    let next = this.parentNumber(node);

    while (next !== undefined && !visited.has(next)) {
      visited.add(next);

      const ancestor = this.readOne(next);

      if (!ancestor.ok) {
        return this.merge([...outcomes, this.fail(ancestor.failure)]);
      }

      // shortcut: an issue closed between this read and the write below is
      // reopened, since REST has no conditional write; revisit if it gains one.
      if (ancestor.node.state === "closed") {
        break;
      }

      if (WAITING_STATUSES.has(ancestor.node.status)) {
        outcomes.push(
          this.write({
            action: `start issue ${next}`,
            done: `Moved issue ${next} to ${STARTED_STATUS}, above issue ${String(node.number)}`,
            endpoint: `repos/{owner}/{repo}/issues/${next}`,
            fields: [`status=${STARTED_STATUS}`],
            method: "PATCH",
          }),
        );
      }

      next = this.parentNumber(ancestor.node);
    }

    return this.merge(outcomes);
  }

  /** Sends one write, and reports what it did when there is a line for it. */
  private write(request: IssueWrite): IssueOutcome {
    const result = this.issueGithubService.run([
      "api",
      "--method",
      request.method,
      request.endpoint,
      "--silent",
      ...request.fields.flatMap((field) => ["--raw-field", field]),
    ]);

    if (!result.succeeded) {
      return this.fail(
        `❌ Unable to ${request.action}: ${this.issueGithubService.describeFailure(result)}`,
      );
    }

    return {
      failures: [],
      lines: request.done === undefined ? [] : [`✅ ${request.done}`],
    };
  }

  // 🌎 Public Methods

  /**
   * Gives one open issue a status, and brings its open descendants along.
   * Starts its ancestors too, unless it goes back to waiting.
   */
  public move(issueNumber: string, status: string): IssueOutcome {
    const issue = this.readOne(issueNumber);

    if (!issue.ok) {
      return this.fail(issue.failure);
    }

    // A status would reopen a closed issue.
    if (issue.node.state === "closed") {
      return { failures: [], lines: [] };
    }

    // The issue itself comes first among these.
    const { descendants, failures } = this.findOpenDescendants(issue.node);
    const moving = descendants
      .map(({ node }) => node)
      .filter((node) =>
        node.number === issue.node.number
          ? node.status !== status
          : DESCENDANT_STATUSES.get(status)?.has(node.status),
      );

    return this.merge([
      ...failures.map((failure) => this.fail(failure)),
      ...moving.map((node) => this.setStatus(node, status)),
      ...(WAITING_STATUSES.has(status)
        ? []
        : [this.startAncestors(issue.node)]),
    ]);
  }

  /** Repairs every open issue, closing first so no closed work is started. */
  public repairAll(): IssueOutcome {
    const listing = this.read(
      OPEN_ISSUES_ENDPOINT,
      ISSUE_NODES_QUERY,
      "list open issues",
    );

    if (!listing.ok) {
      return this.fail(listing.failure);
    }

    const outcomes: IssueOutcome[] = [];

    for (const number of this.findRepairs(listing.nodes)) {
      outcomes.push(this.repairOne(number));
    }

    const outcome = this.merge(outcomes);

    return outcome.lines.length > 0
      ? outcome
      : {
          failures: [],
          lines: ["✅ Every open issue is in step with its parents"],
        };
  }

  /** Repairs the tree around one issue, from the state it is in now. */
  public repairOne(issueNumber: string): IssueOutcome {
    const issue = this.readOne(issueNumber);

    if (!issue.ok) {
      return this.fail(issue.failure);
    }

    if (issue.node.state === "closed") {
      return this.closeDescendants(issue.node);
    }

    return issue.node.status === STARTED_STATUS
      ? this.startAncestors(issue.node)
      : { failures: [], lines: [] };
  }
}
