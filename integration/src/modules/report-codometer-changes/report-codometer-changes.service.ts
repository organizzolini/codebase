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

import {
  BASELINE_ARTIFACT,
  BASELINE_DIRECTORY,
  buildFindBaselineArguments,
} from "./modules/collect-codometer-baseline/collect-codometer-baseline.constants";
import {
  baselineFoundMessage,
  baselineSkippedMessage,
  BODY_FILE_NAME,
  CHANGES_PATTERN,
  failedMessage,
  NO_BASELINE_MESSAGE,
  PULL_REQUEST_UNSET_MESSAGE,
} from "./report-codometer-changes.constants";

import type { Environment } from "../../integration.types";
import type {
  CodometerBaseline,
  ReportCodometerChangesOutcome,
} from "./report-codometer-changes.types";

/**
 * Writes codometer's changes onto a pull request body.
 *
 * Fetches the baseline the latest green `main` run uploaded, when there is one,
 * and has `codometer-cli` diff this run's reports against it. A baseline that
 * cannot be fetched only costs the comparison; the report is still written.
 */
@Injectable()
export class ReportCodometerChangesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly nx: NxService,
    private readonly github: GithubService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Downloads the newest baseline artifact `main` uploaded, if there is one. */
  private fetchBaseline(): CodometerBaseline {
    const repository = this.configService.get("GITHUB_REPOSITORY", {
      infer: true,
    });
    const listed = this.execution.execute([
      "gh",
      ...buildFindBaselineArguments(repository ?? ""),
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

    if (downloaded.status !== 0) {
      return {
        kind: "none",
        line: baselineSkippedMessage(
          this.execution.stderrOf(downloaded).trim(),
        ),
      };
    }

    const server =
      this.configService.get("GITHUB_SERVER_URL", { infer: true }) ??
      "https://github.com";

    return {
      kind: "found",
      url: `${server}/${repository}/actions/runs/${runId}`,
    };
  }

  /**
   * Has `codometer-cli` write the changes to a file, then puts them in the
   * pull request body. Measuring first keeps other writers' edits.
   */
  private rewriteBody(
    pullRequest: string,
    baseline: CodometerBaseline,
    lines: string[],
  ): ReportCodometerChangesOutcome {
    const temporary =
      this.configService.get("RUNNER_TEMP", { infer: true }) || os.tmpdir();
    // A new private directory, so nobody else can have placed the file.
    const bodyFile = path.join(
      fs.mkdtempSync(path.join(temporary, "codometer-")),
      BODY_FILE_NAME,
    );
    fs.writeFileSync(bodyFile, "");

    const { status } = this.nx.run(
      [
        "run",
        "codometer-cli:start",
        "--",
        "changes",
        ...(baseline.kind === "found"
          ? [
              `--baseline=${BASELINE_DIRECTORY}`,
              `--baseline-url=${baseline.url}`,
            ]
          : []),
        `--markdown=${bodyFile}`,
      ],
      { output: "inherit" },
    );

    if (status !== 0) {
      return {
        exitCode: status,
        lines: [...lines, failedMessage("Measuring the changes", "")],
      };
    }

    const changes = fs.readFileSync(bodyFile, "utf8").trim();
    const body = this.execution.execute([
      "gh",
      "pr",
      "view",
      pullRequest,
      "--json=body",
      "--jq=.body",
    ]);

    if (body.status !== 0) {
      return {
        exitCode: body.status,
        lines: [
          ...lines,
          failedMessage(
            "Reading the pull request",
            this.execution.stderrOf(body).trim(),
          ),
        ],
      };
    }

    fs.writeFileSync(
      bodyFile,
      CHANGES_PATTERN.test(body.stdout)
        ? body.stdout.replace(CHANGES_PATTERN, () => changes)
        : `${body.stdout.trimEnd()}\n\n${changes}\n`,
    );

    const edited = this.execution.execute([
      "gh",
      "pr",
      "edit",
      pullRequest,
      `--body-file=${bodyFile}`,
    ]);

    return edited.status === 0
      ? { exitCode: 0, lines }
      : {
          exitCode: edited.status,
          lines: [
            ...lines,
            failedMessage(
              "Editing the pull request",
              this.execution.stderrOf(edited).trim(),
            ),
          ],
        };
  }

  // 🌎 Public Methods

  /**
   * Fetches the baseline and rewrites the pull request body with its changes.
   * @returns Lines to print, and the failed step's exit code.
   */
  public report(): ReportCodometerChangesOutcome {
    const pullRequest = this.configService.get("PULL_REQUEST", { infer: true });

    if (pullRequest === undefined || pullRequest === "") {
      return { exitCode: 1, lines: [PULL_REQUEST_UNSET_MESSAGE] };
    }

    const baseline = this.fetchBaseline();

    return this.rewriteBody(pullRequest, baseline, [
      baseline.kind === "found"
        ? baselineFoundMessage(baseline.url)
        : baseline.line,
    ]);
  }
}
