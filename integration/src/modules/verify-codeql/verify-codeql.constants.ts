import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Check-run name reported by GitHub Advanced Security for CodeQL. */
export const CODEQL_CHECK_NAME = "CodeQL";

/** Workflow path for GitHub CodeQL default setup runs. */
export const CODEQL_WORKFLOW_PATH = "dynamic/github-code-scanning/codeql";

/** Pull-request author login for Dependabot. */
export const DEPENDABOT_LOGIN = "dependabot[bot]";

/** GitHub App identifier for GitHub Advanced Security. */
export const GITHUB_ADVANCED_SECURITY_APP_ID = 57_789;

/** Default maximum wait for CodeQL completion in milliseconds. */
export const MAXIMUM_WAIT_MILLISECONDS = 600_000;

/** Default polling interval in milliseconds. */
export const POLL_INTERVAL_MILLISECONDS = 15_000;

/** Default grace period before failing when no CodeQL check exists. */
export const STARTUP_GRACE_MILLISECONDS = 90_000;

/** Schema for one GitHub check run returned by the REST API. */
export const checkRunSchema = z.object({
  app: z.object({ id: z.number() }).nullable().optional(),
  conclusion: z.string().nullable().optional(),
  id: z.number(),
  name: z.string(),
  status: z.string(),
});

/** Schema for one paginated check-runs API response. */
export const checkRunsPageSchema = z.object({
  check_runs: z.array(checkRunSchema),
});

/** Schema for one GitHub Actions workflow run returned by the REST API. */
export const workflowRunSchema = z.object({
  conclusion: z.string().nullable().optional(),
  id: z.number(),
  path: z.string().optional(),
  status: z.string(),
});

/** Schema for one paginated workflow-runs API response. */
export const workflowRunsPageSchema = z.object({
  workflow_runs: z.array(workflowRunSchema),
});
