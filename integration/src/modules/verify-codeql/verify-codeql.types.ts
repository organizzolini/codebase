import type {
  checkRunSchema,
  workflowRunSchema,
} from "./verify-codeql.constants";
import type { z } from "zod";

// 🏷️ Types

/** GitHub check run parsed from the commits check-runs endpoint. */
export type CheckRun = z.infer<typeof checkRunSchema>;

/** Context passed when evaluating a CodeQL check run. */
export interface CheckRunContext {
  readonly codeqlRunPresent: boolean;
  readonly elapsedMilliseconds: number;
  readonly headSha: string;
  readonly pullRequestAuthor: string;
  readonly startupGraceMilliseconds: number;
}

/** Validated environment inputs for verifying CodeQL on a commit. */
export interface VerifyCodeqlInputs {
  readonly headSha: string;
  readonly pullRequestAuthor: string;
  readonly repository: string;
}

/** Optional timing and sleep overrides for deterministic testing. */
export interface VerifyCodeqlOptions {
  readonly maximumWaitMilliseconds?: number;
  readonly pollIntervalMilliseconds?: number;
  readonly sleep?: (milliseconds: number) => Promise<void>;
  readonly startupGraceMilliseconds?: number;
}

/** Outcome of one CodeQL polling iteration. */
export type VerifyCodeqlPollResult =
  | VerifyCodeqlVerdict
  | { readonly kind: "wait"; readonly message: string };

/** Resolved polling timing and sleep function. */
export interface VerifyCodeqlPollSettings {
  readonly maximumWaitMilliseconds: number;
  readonly pollIntervalMilliseconds: number;
  readonly sleep: (milliseconds: number) => Promise<void>;
  readonly startupGraceMilliseconds: number;
}

/** Final outcome of verifying CodeQL for a pull request commit. */
export type VerifyCodeqlVerdict =
  | { readonly kind: "fail"; readonly message: string }
  | { readonly kind: "pass"; readonly message: string };

/** GitHub Actions workflow run parsed from the actions runs endpoint. */
export type WorkflowRun = z.infer<typeof workflowRunSchema>;
