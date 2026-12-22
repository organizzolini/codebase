import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { z } from "zod";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import {
  checkRunsPageSchema,
  CODEQL_CHECK_NAME,
  CODEQL_WORKFLOW_PATH,
  DEPENDABOT_LOGIN,
  GITHUB_ADVANCED_SECURITY_APP_ID,
  MAXIMUM_WAIT_MILLISECONDS,
  POLL_INTERVAL_MILLISECONDS,
  STARTUP_GRACE_MILLISECONDS,
  workflowRunsPageSchema,
} from "./verify-codeql.constants";

import type { Environment } from "../../integration.types";
import type {
  CheckRun,
  CheckRunContext,
  VerifyCodeqlInputs,
  VerifyCodeqlOptions,
  VerifyCodeqlPollResult,
  VerifyCodeqlPollSettings,
  VerifyCodeqlVerdict,
  WorkflowRun,
} from "./verify-codeql.types";

/**
 * Polls GitHub for the CodeQL default-setup workflow run and check run on a
 * pull request commit, verifying both completed cleanly before merge.
 */
@Injectable()
export class VerifyCodeqlService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(VerifyCodeqlService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Waits for the given duration using a timer. */
  private async delay(milliseconds: number): Promise<void> {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, milliseconds);
    });
  }

  /** Evaluates the latest CodeQL check run against the pull request policy. */
  private evaluateCodeqlCheck(
    checkRun: CheckRun | undefined,
    context: CheckRunContext,
  ): VerifyCodeqlPollResult {
    if (checkRun === undefined) {
      if (
        !context.codeqlRunPresent &&
        context.elapsedMilliseconds >= context.startupGraceMilliseconds
      ) {
        return {
          kind: "fail",
          message: `No CodeQL check run found for commit ${context.headSha}. GitHub started no scan, and re-running this job will not start one: check GitHub's status page, then push the next commit.`,
        };
      }

      return { kind: "wait", message: "⏳ Waiting for the CodeQL check run." };
    }

    if (checkRun.status !== "completed") {
      return {
        kind: "wait",
        message: `⏳ Waiting for the CodeQL check run (${checkRun.status}).`,
      };
    }

    return this.evaluateCompletedCheck(checkRun, context);
  }

  /** Evaluates the latest CodeQL workflow run when one exists. */
  private evaluateCodeqlRun(
    run: undefined | WorkflowRun,
  ): undefined | VerifyCodeqlPollResult {
    if (run === undefined) {
      return undefined;
    }

    if (run.status !== "completed") {
      return {
        kind: "wait",
        message: `⏳ Waiting for CodeQL workflow run ${String(run.id)} (${run.status}).`,
      };
    }

    if (run.conclusion !== "success") {
      return {
        kind: "fail",
        message: `CodeQL workflow run ${String(run.id)} concluded with '${run.conclusion ?? ""}'.`,
      };
    }

    return undefined;
  }

  /** Evaluates the conclusion of a completed CodeQL check run. */
  private evaluateCompletedCheck(
    checkRun: CheckRun,
    context: CheckRunContext,
  ): VerifyCodeqlVerdict {
    const conclusion = checkRun.conclusion ?? "";

    if (conclusion === "success") {
      return { kind: "pass", message: "✅ CodeQL passed." };
    }

    if (
      conclusion === "neutral" &&
      !context.codeqlRunPresent &&
      context.pullRequestAuthor === DEPENDABOT_LOGIN
    ) {
      return {
        kind: "pass",
        message: "⏭️ CodeQL concluded 'neutral' on Dependabot pull request.",
      };
    }

    return {
      kind: "fail",
      message: `CodeQL check run concluded with '${conclusion}'.`,
    };
  }

  /** Queries one paginated GitHub API endpoint and validates every page. */
  private fetchPages<T>(endpoint: string, pageSchema: z.ZodType<T>): T[] {
    const result = this.execution.execute([
      "gh",
      "api",
      "--paginate",
      "--slurp",
      endpoint,
    ]);

    if (result.status !== 0) {
      throw new Error(this.execution.stderrOf(result));
    }

    return z.array(pageSchema).parse(JSON.parse(result.stdout));
  }

  /** Returns the newest CodeQL check run from GitHub Advanced Security. */
  private findLatestCodeqlCheck(
    repository: string,
    headSha: string,
  ): CheckRun | undefined {
    const pages = this.fetchPages(
      `repos/${repository}/commits/${headSha}/check-runs?per_page=100`,
      checkRunsPageSchema,
    );

    return this.selectLatestById(
      pages
        .flatMap((page) => page.check_runs)
        .filter(
          (checkRun) =>
            checkRun.app?.id === GITHUB_ADVANCED_SECURITY_APP_ID &&
            checkRun.name === CODEQL_CHECK_NAME,
        ),
    );
  }

  /** Returns the newest CodeQL default-setup workflow run for the commit. */
  private findLatestCodeqlRun(
    repository: string,
    headSha: string,
  ): undefined | WorkflowRun {
    const pages = this.fetchPages(
      `repos/${repository}/actions/runs?head_sha=${headSha}&per_page=100`,
      workflowRunsPageSchema,
    );

    return this.selectLatestById(
      pages
        .flatMap((page) => page.workflow_runs)
        .filter((run) => run.path === CODEQL_WORKFLOW_PATH),
    );
  }

  /** Runs one polling check against the workflow runs and check runs APIs. */
  private pollOnce(
    inputs: VerifyCodeqlInputs,
    elapsedMilliseconds: number,
    startupGraceMilliseconds: number,
  ): VerifyCodeqlPollResult {
    const codeqlRun = this.findLatestCodeqlRun(
      inputs.repository,
      inputs.headSha,
    );
    const runResult = this.evaluateCodeqlRun(codeqlRun);

    if (runResult !== undefined) {
      return runResult;
    }

    const codeqlCheck = this.findLatestCodeqlCheck(
      inputs.repository,
      inputs.headSha,
    );

    return this.evaluateCodeqlCheck(codeqlCheck, {
      codeqlRunPresent: codeqlRun !== undefined,
      elapsedMilliseconds,
      headSha: inputs.headSha,
      pullRequestAuthor: inputs.pullRequestAuthor,
      startupGraceMilliseconds,
    });
  }

  /** Polls until a terminal verdict is reached or the wait budget expires. */
  private async pollUntilSettled(
    inputs: VerifyCodeqlInputs,
    settings: VerifyCodeqlPollSettings,
  ): Promise<VerifyCodeqlVerdict> {
    for (
      let elapsedMilliseconds = 0;
      elapsedMilliseconds <= settings.maximumWaitMilliseconds;
      elapsedMilliseconds += settings.pollIntervalMilliseconds
    ) {
      const result = this.pollOnce(
        inputs,
        elapsedMilliseconds,
        settings.startupGraceMilliseconds,
      );

      if (result.kind !== "wait") {
        return result;
      }

      if (elapsedMilliseconds >= settings.maximumWaitMilliseconds) {
        break;
      }

      this.logger.info(result.message);
      await settings.sleep(settings.pollIntervalMilliseconds);
    }

    return {
      kind: "fail",
      message: `Timed out waiting for CodeQL on commit ${inputs.headSha}.`,
    };
  }

  /** Reads and validates the required environment inputs. */
  private readInputs():
    | VerifyCodeqlInputs
    | { readonly kind: "fail"; readonly message: string } {
    const repository =
      this.configService.get("GITHUB_REPOSITORY", { infer: true }) ?? "";
    const headSha = this.configService.get("HEAD_SHA", { infer: true }) ?? "";
    const pullRequestAuthor =
      this.configService.get("PULL_REQUEST_AUTHOR", { infer: true }) ?? "";

    if (repository === "") {
      return { kind: "fail", message: "GITHUB_REPOSITORY is unset." };
    }

    if (headSha === "") {
      return { kind: "fail", message: "HEAD_SHA is unset." };
    }

    return { headSha, pullRequestAuthor, repository };
  }

  /** Resolves polling options with default values. */
  private resolveSettings(
    options: VerifyCodeqlOptions,
  ): VerifyCodeqlPollSettings {
    return {
      maximumWaitMilliseconds:
        options.maximumWaitMilliseconds ?? MAXIMUM_WAIT_MILLISECONDS,
      pollIntervalMilliseconds:
        options.pollIntervalMilliseconds ?? POLL_INTERVAL_MILLISECONDS,
      sleep:
        options.sleep ??
        (async (milliseconds: number): Promise<void> => {
          await this.delay(milliseconds);
        }),
      startupGraceMilliseconds:
        options.startupGraceMilliseconds ?? STARTUP_GRACE_MILLISECONDS,
    };
  }

  /** Picks the item with the highest numeric identifier, if any exist. */
  private selectLatestById<T extends { readonly id: number }>(
    items: readonly T[],
  ): T | undefined {
    let latest: T | undefined;

    for (const item of items) {
      if (latest === undefined || item.id > latest.id) {
        latest = item;
      }
    }

    return latest;
  }

  // 🌎 Public Methods

  /** Polls until CodeQL succeeds, fails, or exceeds the wait timeout. */
  public async verify(
    options: VerifyCodeqlOptions = {},
  ): Promise<VerifyCodeqlVerdict> {
    const inputs = this.readInputs();

    if ("kind" in inputs) {
      return inputs;
    }

    try {
      return await this.pollUntilSettled(inputs, this.resolveSettings(options));
    } catch (error) {
      return {
        kind: "fail",
        message: error instanceof Error ? error.message : String(error),
      };
    }
  }
}
