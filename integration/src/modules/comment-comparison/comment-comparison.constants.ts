import type {
  CodometerBaseline,
  ComparisonTool,
} from "./comment-comparison.types";

// 🔐 Private Constants

/** GitHub's limit on a comment. */
const MAXIMUM_COMMENT_CHARACTERS = 65_536;

/** Ends a report that had to be shortened. */
const SHORTENED_NOTE =
  "\n\n_The rest is left out, because the report is too long._";

// 🔑 Public Constants

/** Every tool with a comparison; each is one entry. */
export const COMPARISON_TOOLS: readonly ComparisonTool[] = [
  {
    hasLinkAndLimit: true,
    isBaselineTaken: true,
    isSectionLeft: true,
    name: "codometer",
    target: "configuration:codometer-compare",
  },
];

/** The login comments are posted as in a workflow. */
export const COMMENT_AUTHOR = "github-actions[bot]";

/** The file a comparison is written to. */
export const COMPARISON_FILE_NAME = "comparison.md";

/** Succeeds only where `HEAD` is a merge. */
export const MERGE_CHECK_COMMAND = [
  "git",
  "rev-parse",
  "--verify",
  "--quiet",
  "HEAD^2",
] as const;

export const NO_PULL_REQUEST_MESSAGE =
  "ℹ️ No pull request, so there is nothing to compare.";

export const NOT_A_NUMBER_MESSAGE = "❌ PULL_REQUEST must be a number";

export const NOT_A_MERGE_MESSAGE =
  "❌ HEAD is not a merge commit, so its first parent is not the base to compare the pull request with";

export const NO_BASELINE_MESSAGE =
  "ℹ️ No codometer baseline from main to compare against yet.";

/** Reports a failed baseline fetch; the report goes on without. */
export const baselineSkippedMessage = (reason: string): string =>
  `::warning::Reporting without a codometer baseline: ${reason}`;

/** Says which run the baseline came from, or why there is none. */
export const describeBaseline = (baseline: CodometerBaseline): string =>
  baseline.kind === "found"
    ? `📥 Comparing against the codometer baseline of ${baseline.url}`
    : baseline.line;

/** Refuses a tool that is not listed, naming those that are. */
export const unknownToolMessage = (tool: string): string =>
  `❌ ${tool} is no tool with a comparison to comment; name one of: ${COMPARISON_TOOLS.map(({ name }) => name).join(", ")}`;

/** Reports a comparison that failed; its own output says why. */
export const compareFailedMessage = (tool: string): string =>
  `❌ Comparing ${tool} failed`;

/** The hidden line that finds a tool's comment again. */
export const buildMarker = (tool: string): string => `<!-- ${tool}-compare -->`;

/** The most a comment may hold under its marker line. */
export const maximumReportCharacters = (tool: string): number =>
  MAXIMUM_COMMENT_CHARACTERS - buildMarker(tool).length - 1;

/** The report, shortened at a line where still over the limit. */
export const fitReport = (report: string, tool: string): string => {
  const limit = maximumReportCharacters(tool);

  if (report.length <= limit) return report;

  const kept = report.slice(0, limit - SHORTENED_NOTE.length);

  return `${kept.slice(0, kept.lastIndexOf("\n"))}${SHORTENED_NOTE}`;
};

/** What an earlier comment says once nothing changes. */
export const unchangedComment = (tool: string): string =>
  `✅ This pull request no longer changes anything ${tool} measures.`;

/** Says why nothing was commented. */
export const nothingChangedMessage = (tool: string): string =>
  `ℹ️ Nothing ${tool} measures changed, so there is no comment.`;

/** Reports the comment written. */
export const commentedMessage = (tool: string, pullRequest: string): string =>
  `💬 Commented the ${tool} comparison on pull request ${pullRequest}.`;

/** Warns that the token may not comment. */
export const refusedCommentMessage = (reason: string): string =>
  `::warning::Could not comment on the pull request: ${reason}`;
