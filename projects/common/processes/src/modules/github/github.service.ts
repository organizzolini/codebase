import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import { COMMENTS_PER_PAGE, commentsSchema } from "./github.constants";

import type { ExecutionResult } from "../execution/execution.types";
import type {
  FindCommentArguments,
  UpsertCommentArguments,
} from "./github.types";

/** Runs the GitHub CLI commands several projects share. */
@Injectable()
export class GithubService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Downloads the named artifact of a workflow run into `directory`. */
  public downloadRunArtifact(
    runId: string,
    name: string,
    directory: string,
  ): ExecutionResult {
    return this.execution.execute([
      "gh",
      "run",
      "download",
      runId,
      `--name=${name}`,
      `--dir=${directory}`,
    ]);
  }

  /**
   * Returns the id of the author's oldest comment starting with `marker`.
   * Throws when listing fails, so failure never reads as absence.
   */
  public findComment({
    author,
    marker,
    pullRequest,
  }: FindCommentArguments): number | undefined {
    // Pages are asked for one by one: `--paginate` can stop early without an error.
    for (let page = 1; ; page += 1) {
      const listed = this.execution.requireSuccess(
        this.execution.execute([
          "gh",
          "api",
          `repos/{owner}/{repo}/issues/${String(pullRequest)}/comments?per_page=${String(COMMENTS_PER_PAGE)}&page=${String(page)}`,
        ]),
        "gh api issues comments",
      );
      const comments = commentsSchema.parse(JSON.parse(listed));
      const matches = comments.filter(
        (comment) =>
          comment.user?.login === author &&
          comment.body?.startsWith(marker) === true,
      );

      if (matches.length > 0) {
        return Math.min(...matches.map((comment) => comment.id));
      }

      if (comments.length < COMMENTS_PER_PAGE) {
        return undefined;
      }
    }
  }

  /**
   * Updates the comment `findComment` finds, else creates one. A failed write
   * is returned.
   */
  public upsertComment({
    body,
    ...wanted
  }: UpsertCommentArguments): ExecutionResult {
    const id = this.findComment(wanted);
    const [method, resource]: [string, string] =
      id === undefined
        ? ["POST", `${String(wanted.pullRequest)}/comments`]
        : ["PATCH", `comments/${String(id)}`];

    return this.execution.execute(
      [
        "gh",
        "api",
        "--method",
        method,
        `repos/{owner}/{repo}/issues/${resource}`,
        "--input",
        "-",
      ],
      { input: JSON.stringify({ body: `${wanted.marker}\n${body}` }) },
    );
  }
}
