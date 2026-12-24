import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService, GithubService } from "@codebase/processes";

import {
  BASELINE_ARTIFACT,
  BASELINE_DIRECTORY,
  buildFindBaselineArguments,
} from "./modules/collect-codometer-baseline/collect-codometer-baseline.constants";
import {
  baselineFoundMessage,
  baselineSkippedMessage,
  BODY_FILE_NAME,
  CHANGES_CLI,
  CHANGES_CONFIGURATION,
  CHANGES_ENVIRONMENT,
  CHANGES_PATTERN,
  failedMessage,
  maximumSectionCharacters,
  NO_BASELINE_MESSAGE,
  PULL_REQUEST_BASE_UNSET_MESSAGE,
  PULL_REQUEST_UNSET_MESSAGE,
} from "./report-codometer-changes.constants";

import type { Environment } from "../../integration.types";
import type {
  CodometerBaseline,
  CodometerComparison,
  ReportCodometerChangesOutcome,
} from "./report-codometer-changes.types";
import type { ExecutionResult } from "@codebase/processes";

/**
 * Writes what a pull request changed onto its body.
 *
 * `codometer changes` compares the checked-out merge with the pull request's
 * base. The baseline `main` uploaded, when there is one, gives only the bundle
 * sizes, so one that cannot be fetched still leaves a report.
 */
@Injectable()
export class ReportCodometerChangesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly github: GithubService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Makes the empty file the description is put together in. */
  private createBodyFile(): string {
    const temporary =
      this.configService.get("RUNNER_TEMP", { infer: true }) || os.tmpdir();
    // A new private directory, so nobody else can have placed the file.
    const bodyFile = path.join(
      fs.mkdtempSync(path.join(temporary, "codometer-")),
      BODY_FILE_NAME,
    );
    fs.writeFileSync(bodyFile, "");

    return bodyFile;
  }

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

  /** Has `codometer changes` write the section into `bodyFile`. */
  private measureChanges({
    base,
    baseline,
    body,
    bodyFile,
    pullRequest,
  }: CodometerComparison): ExecutionResult {
    const server =
      this.configService.get("GITHUB_SERVER_URL", { infer: true }) ??
      "https://github.com";
    const repository = this.configService.get("GITHUB_REPOSITORY", {
      infer: true,
    });

    // No shell reads these, so a branch name is only ever a name.
    return this.execution.execute(
      [
        "node",
        "--import",
        "@swc-node/register/esm-register",
        CHANGES_CLI,
        "changes",
        `--config=${CHANGES_CONFIGURATION}`,
        `--base=origin/${base}`,
        // The checked-out merge, so files the job made are no part of it.
        "--head=HEAD",
        `--pull-request-url=${server}/${repository}/pull/${pullRequest}`,
        `--maximum-characters=${String(maximumSectionCharacters(body))}`,
        ...(baseline.kind === "found"
          ? [
              `--baseline=${BASELINE_DIRECTORY}`,
              `--baseline-url=${baseline.url}`,
            ]
          : []),
        `--markdown=${bodyFile}`,
      ],
      { env: CHANGES_ENVIRONMENT, output: "inherit" },
    );
  }

  /** Reads the pull request's description as it is now. */
  private readBody(pullRequest: string): ExecutionResult {
    return this.execution.execute([
      "gh",
      "pr",
      "view",
      pullRequest,
      "--json=body",
      "--jq=.body",
    ]);
  }

  /**
   * Puts the changes in the description. It is read again after measuring,
   * which keeps what others wrote meanwhile.
   */
  private rewriteBody(
    comparison: Omit<CodometerComparison, "body" | "bodyFile">,
    lines: string[],
  ): ReportCodometerChangesOutcome {
    const { pullRequest } = comparison;
    const failure = (
      step: string,
      result: ExecutionResult,
    ): ReportCodometerChangesOutcome => ({
      exitCode: result.status,
      lines: [
        ...lines,
        failedMessage(step, this.execution.stderrOf(result).trim()),
      ],
    });
    const first = this.readBody(pullRequest);

    if (first.status !== 0) {
      return failure("Reading the pull request", first);
    }

    const bodyFile = this.createBodyFile();
    const measured = this.measureChanges({
      ...comparison,
      body: first.stdout,
      bodyFile,
    });

    if (measured.status !== 0) {
      return failure("Measuring the changes", measured);
    }

    const changes = fs.readFileSync(bodyFile, "utf8").trim();
    const latest = this.readBody(pullRequest);

    if (latest.status !== 0) {
      return failure("Reading the pull request", latest);
    }

    fs.writeFileSync(
      bodyFile,
      CHANGES_PATTERN.test(latest.stdout)
        ? latest.stdout.replace(CHANGES_PATTERN, () => changes)
        : `${latest.stdout.trimEnd()}\n\n${changes}\n`,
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
      : failure("Editing the pull request", edited);
  }

  // 🌎 Public Methods

  /**
   * Fetches the baseline and writes the pull request's changes into its body.
   * @returns Lines to print, and the failed step's exit code.
   */
  public report(): ReportCodometerChangesOutcome {
    const pullRequest = this.configService.get("PULL_REQUEST", { infer: true });

    if (pullRequest === undefined || pullRequest === "") {
      return { exitCode: 1, lines: [PULL_REQUEST_UNSET_MESSAGE] };
    }

    const base = this.configService.get("PULL_REQUEST_BASE", { infer: true });

    if (base === undefined || base === "") {
      return { exitCode: 1, lines: [PULL_REQUEST_BASE_UNSET_MESSAGE] };
    }

    const baseline = this.fetchBaseline();

    return this.rewriteBody({ base, baseline, pullRequest }, [
      baseline.kind === "found"
        ? baselineFoundMessage(baseline.url)
        : baseline.line,
    ]);
  }
}
