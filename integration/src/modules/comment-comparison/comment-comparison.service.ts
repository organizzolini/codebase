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
  baselineSkippedMessage,
  buildMarker,
  COMMENT_AUTHOR,
  commentedMessage,
  compareFailedMessage,
  COMPARISON_FILE_NAME,
  COMPARISON_TOOLS,
  describeBaseline,
  fitReport,
  maximumReportCharacters,
  MERGE_CHECK_COMMAND,
  NO_BASELINE_MESSAGE,
  NO_PULL_REQUEST_MESSAGE,
  NOT_A_MERGE_MESSAGE,
  NOT_A_NUMBER_MESSAGE,
  nothingChangedMessage,
  refusedCommentMessage,
  unchangedComment,
  unknownToolMessage,
} from "./comment-comparison.constants";
import {
  BASELINE_ARTIFACT,
  BASELINE_DIRECTORY,
  buildFindBaselineArguments,
} from "./modules/collect-codometer-baseline/collect-codometer-baseline.constants";
import { DescriptionSectionService } from "./modules/description-section/description-section.service";

import type { Environment } from "../../integration.types";
import type {
  CodometerBaseline,
  CommentComparisonOutcome,
  CommentWrite,
  ComparisonArguments,
  ComparisonRequest,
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
    { baseline, pullRequest, tool }: ComparisonArguments,
    file: string,
  ): string[] {
    const found =
      baseline?.kind === "found"
        ? [`--baseline=${BASELINE_DIRECTORY}`, `--baselineUrl=${baseline.url}`]
        : [];
    const linked = tool.hasLinkAndLimit
      ? [
          `--pullRequestUrl=${this.readRepositoryUrl()}/pull/${pullRequest}`,
          `--maximumCharacters=${String(maximumReportCharacters(tool.name))}`,
        ]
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

  /** Downloads the newest baseline artifact `main` uploaded, if there is one. */
  private fetchBaseline(): CodometerBaseline {
    const listed = this.execution.execute([
      "gh",
      ...buildFindBaselineArguments(
        this.configService.get("GITHUB_REPOSITORY", { infer: true }) ?? "",
      ),
    ]);

    if (listed.status !== 0) {
      return {
        kind: "none",
        line: baselineSkippedMessage(this.execution.stderrOf(listed).trim()),
      };
    }

    const runId = listed.stdout.trim();

    if (runId === "" || runId === "null") {
      return { kind: "none", line: NO_BASELINE_MESSAGE };
    }

    const downloaded = this.github.downloadRunArtifact(
      runId,
      BASELINE_ARTIFACT,
      BASELINE_DIRECTORY,
    );

    return downloaded.status === 0
      ? {
          kind: "found",
          url: `${this.readRepositoryUrl()}/actions/runs/${runId}`,
        }
      : {
          kind: "none",
          line: baselineSkippedMessage(
            this.execution.stderrOf(downloaded).trim(),
          ),
        };
  }

  /**
   * Creates or updates the tool's comment; with nothing changed, only updates.
   * A read-only token is a warning, and the report goes to the log.
   */
  private post(
    { pullRequest, tool }: ComparisonRequest,
    report: string,
  ): CommentComparisonOutcome {
    const body = report === "" ? unchangedComment(tool.name) : report;

    try {
      const isWritten = this.write(
        {
          author: COMMENT_AUTHOR,
          marker: buildMarker(tool.name),
          pullRequest: Number(pullRequest),
        },
        { body, isUpdateOnly: report === "", tool: tool.name },
      );
      const line = isWritten
        ? commentedMessage(tool.name, pullRequest)
        : nothingChangedMessage(tool.name);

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

    return this.execution.execute(MERGE_CHECK_COMMAND).status === 0
      ? { pullRequest, tool }
      : { exitCode: 1, lines: [NOT_A_MERGE_MESSAGE] };
  }

  /** Compares, comments, and removes the old section. */
  private report(request: ComparisonRequest): CommentComparisonOutcome {
    const { pullRequest, tool } = request;
    const baseline = tool.isBaselineTaken ? this.fetchBaseline() : undefined;
    const lines = baseline === undefined ? [] : [describeBaseline(baseline)];
    const { file, status } = this.compare({ ...request, baseline });

    if (status !== 0) {
      return {
        exitCode: status,
        lines: [...lines, compareFailedMessage(tool.name)],
      };
    }

    const posted = this.post(request, fs.readFileSync(file, "utf8").trim());
    const removed =
      posted.exitCode === 0 && tool.isSectionLeft
        ? this.descriptionSection.remove(pullRequest, tool.name)
        : { exitCode: posted.exitCode, lines: [] };

    return {
      exitCode: removed.exitCode,
      lines: [...lines, ...posted.lines, ...removed.lines],
    };
  }

  /** Writes the comment, unless only an earlier one should be and none is. */
  private write(
    wanted: FindCommentArguments,
    { body, isUpdateOnly, tool }: CommentWrite,
  ): boolean {
    if (isUpdateOnly && this.github.findComment(wanted) === undefined) {
      return false;
    }

    this.execution.requireSuccess(
      this.github.upsertComment({ ...wanted, body: fitReport(body, tool) }),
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

    return "exitCode" in request ? request : this.report(request);
  }
}
