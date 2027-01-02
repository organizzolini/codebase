import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  ExecutionService,
  GithubService,
  NxService,
} from "@codebase/processes";

import { isRefused } from "../../integration.constants";

import {
  BUILD_FAILED_NOTE,
  BUILD_OUTCOMES,
  buildFindBaselineArguments,
  buildMarker,
  COMMENT_AUTHOR,
  commentedMessage,
  compareFailedMessage,
  COMPARISON_FILE_NAME,
  COMPARISON_TOOLS,
  composeComment,
  describeBaseline,
  failedBaseline,
  maximumReportCharacters,
  MERGE_CHECK_COMMAND,
  missingBaseline,
  NO_PULL_REQUEST_MESSAGE,
  NOT_A_MERGE_MESSAGE,
  NOT_A_NUMBER_MESSAGE,
  NOT_AN_OUTCOME_MESSAGE,
  nothingChangedMessage,
  refusedCommentMessage,
  unknownToolMessage,
} from "./comment-comparison.constants";
import { DescriptionSectionService } from "./modules/description-section/description-section.service";

import type { Environment } from "../../integration.types";
import type {
  CommentComparisonOutcome,
  CommentWrite,
  ComparisonArguments,
  ComparisonBaseline,
  ComparisonRequest,
  FetchedBaseline,
} from "./comment-comparison.types";
import type { FindCommentArguments } from "@codebase/processes";

/**
 * Comments what a tool's comparison found on a pull request.
 *
 * The tool compares the checked-out merge with its first parent, the base it
 * was merged into. An empty report means nothing changed.
 */
@Injectable()
export class CommentComparisonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly github: GithubService,
    private readonly nx: NxService,
    private readonly descriptionSection: DescriptionSectionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What the compare target is run with. */
  private buildCompareArguments(
    { baseline, note, pullRequest, tool }: ComparisonArguments,
    file: string,
  ): string[] {
    const found =
      baseline?.kind === "found"
        ? [
            `--baseline=${tool.baseline?.directory}`,
            `--baselineUrl=${baseline.url}`,
          ]
        : [];
    const linked = tool.hasLink
      ? [`--pullRequestUrl=${this.readRepositoryUrl()}/pull/${pullRequest}`]
      : [];

    return [
      "run",
      tool.target,
      // The base exactly as merged, however its branch has moved since.
      "--base=HEAD^1",
      // The checked-out merge, so files the job made are no part of it.
      "--head=HEAD",
      `--output=${file}`,
      ...found,
      ...linked,
      `--maximumCharacters=${String(maximumReportCharacters(tool.name, note))}`,
    ];
  }

  /** Runs the tool's compare target, writing its report to a new folder. */
  private compare(wanted: ComparisonArguments): {
    file: string;
    status: number;
  } {
    const temporary =
      this.configService.get("RUNNER_TEMP", { infer: true }) || os.tmpdir();
    const file = path.join(
      fs.mkdtempSync(path.join(temporary, `${wanted.tool.name}-`)),
      COMPARISON_FILE_NAME,
    );
    const { status } = this.nx.run(this.buildCompareArguments(wanted, file), {
      output: "inherit",
    });

    return { file, status };
  }

  /** Compares, comments, and removes the old section. */
  private compareAndComment(
    request: ComparisonRequest,
  ): CommentComparisonOutcome {
    const { isBuildFailed, pullRequest, tool } = request;
    const baseline =
      tool.baseline && this.fetchBaseline(tool.name, tool.baseline);
    const lines =
      baseline === undefined ? [] : [describeBaseline(tool.name, baseline)];
    // Only sizes can go unmeasured, and only a tool with a baseline has them.
    const note =
      baseline === undefined
        ? ""
        : baseline.kind === "none"
          ? baseline.note
          : isBuildFailed
            ? BUILD_FAILED_NOTE
            : "";
    const { file, status } = this.compare({ ...request, baseline, note });
    const report =
      status === 0 || fs.existsSync(file)
        ? fs.readFileSync(file, "utf8").trim()
        : "";

    if (status !== 0) {
      // What it did compare, such as the other projects, is still worth reading.
      const postedLines =
        report === "" ? [] : this.post(request, { note, report }).lines;

      return {
        exitCode: status,
        lines: [...lines, ...postedLines, compareFailedMessage(tool.name)],
      };
    }

    const posted = this.post(request, { note, report });
    const removed =
      posted.exitCode === 0 && tool.hasOldSection
        ? this.descriptionSection.remove(pullRequest, tool.name)
        : { exitCode: posted.exitCode, lines: [] };

    return {
      exitCode: removed.exitCode,
      lines: [...lines, ...posted.lines, ...removed.lines],
    };
  }

  /** Downloads the newest baseline artifact `main` uploaded, if there is one. */
  private fetchBaseline(
    tool: string,
    { artifact, directory }: ComparisonBaseline,
  ): FetchedBaseline {
    const listed = this.execution.execute([
      "gh",
      ...buildFindBaselineArguments(
        this.configService.get("GITHUB_REPOSITORY", { infer: true }) ?? "",
        artifact,
      ),
    ]);

    if (listed.status !== 0) {
      return failedBaseline(tool, this.execution.stderrOf(listed).trim());
    }

    const runId = listed.stdout.trim();

    if (runId === "" || runId === "null") {
      return missingBaseline(tool);
    }

    const downloaded = this.github.downloadRunArtifact(
      runId,
      artifact,
      directory,
    );

    return downloaded.status === 0
      ? {
          kind: "found",
          url: `${this.readRepositoryUrl()}/actions/runs/${runId}`,
        }
      : failedBaseline(tool, this.execution.stderrOf(downloaded).trim());
  }

  /**
   * Creates or updates the tool's comment; with nothing changed, only updates.
   * A read-only token is a warning, and the report goes to the log.
   */
  private post(
    { pullRequest, tool }: ComparisonRequest,
    { note, report }: { note: string; report: string },
  ): CommentComparisonOutcome {
    const body = composeComment(tool.name, report, note);

    try {
      const isWritten = this.write(
        {
          author: COMMENT_AUTHOR,
          marker: buildMarker(tool.name),
          pullRequest: Number(pullRequest),
        },
        { body, isUpdateOnly: report === "" },
      );
      const line = isWritten
        ? commentedMessage(tool.name, pullRequest)
        : nothingChangedMessage(tool.name, note);

      return { exitCode: 0, lines: [line] };
    } catch (error: unknown) {
      const reason = this.execution.describeError(error);

      return isRefused(reason)
        ? { exitCode: 0, lines: [refusedCommentMessage(reason), body] }
        : { exitCode: 1, lines: [reason] };
    }
  }

  /** The repository's page, which files and runs are linked beneath. */
  private readRepositoryUrl(): string {
    const server =
      this.configService.get("GITHUB_SERVER_URL", { infer: true }) ??
      "https://github.com";

    return `${server}/${this.configService.get("GITHUB_REPOSITORY", { infer: true })}`;
  }

  /** The run asked for, or why there is nothing to compare. */
  private readRequest(
    name: string,
  ): CommentComparisonOutcome | ComparisonRequest {
    const tool = COMPARISON_TOOLS.find((entry) => entry.name === name);

    if (tool === undefined) {
      return { exitCode: 1, lines: [unknownToolMessage(name)] };
    }

    const pullRequest = this.configService.get("PULL_REQUEST", { infer: true });

    if (pullRequest === undefined || pullRequest === "") {
      return { exitCode: 0, lines: [NO_PULL_REQUEST_MESSAGE] };
    }

    // It reaches command lines and URLs.
    if (!/^\d+$/u.test(pullRequest)) {
      return { exitCode: 1, lines: [NOT_A_NUMBER_MESSAGE] };
    }

    const isBuildFailed = BUILD_OUTCOMES.get(
      this.configService.get("COMPARISON_BUILD_OUTCOME", { infer: true }) ?? "",
    );

    if (isBuildFailed === undefined) {
      return { exitCode: 1, lines: [NOT_AN_OUTCOME_MESSAGE] };
    }

    return this.execution.execute(MERGE_CHECK_COMMAND).status === 0
      ? { isBuildFailed, pullRequest, tool }
      : { exitCode: 1, lines: [NOT_A_MERGE_MESSAGE] };
  }

  /** Writes the comment, unless only an earlier one should be and none is. */
  private write(
    wanted: FindCommentArguments,
    { body, isUpdateOnly }: CommentWrite,
  ): boolean {
    if (isUpdateOnly && this.github.findComment(wanted) === undefined) {
      return false;
    }

    this.execution.requireSuccess(
      this.github.upsertComment({ ...wanted, body }),
      "gh api issues comments",
    );

    return true;
  }

  // 🌎 Public Methods

  /**
   * Compares with the base and comments what changed.
   * @returns Lines to print, and what to exit with.
   */
  public comment(name: string): CommentComparisonOutcome {
    const request = this.readRequest(name);

    return "exitCode" in request ? request : this.compareAndComment(request);
  }
}
