import type {
  ComparisonBaseline,
  ComparisonTool,
  FetchedBaseline,
} from "./comment-comparison.types";

// 🔐 Private Constants

/** GitHub's limit on a comment. */
const MAXIMUM_COMMENT_CHARACTERS = 65_536;

/** Ends a report that had to be shortened. */
const SHORTENED_NOTE =
  "\n\n_The rest is left out, because the report is too long._";

// 🔑 Public Constants

/** The outcomes of a workflow step, with those meaning it failed. */
export const BUILD_OUTCOMES: ReadonlyMap<string, boolean> = new Map([
  ["", false],
  ["cancelled", true],
  ["failure", true],
  ["skipped", false],
  ["success", false],
]);

/** The codometer reports of `main`: the artifact and its folder. */
export const CODOMETER_BASELINE: ComparisonBaseline = {
  artifact: "codometer-reports-main",
  directory: "codometer-baseline",
};

/** Every tool with a comparison; each is one entry. */
export const COMPARISON_TOOLS: readonly ComparisonTool[] = [
  {
    baseline: CODOMETER_BASELINE,
    hasLink: true,
    hasOldSection: true,
    name: "codometer",
    target: "configuration:codometer-compare",
  },
  {
    hasLink: false,
    hasOldSection: false,
    name: "callidescope",
    target: "configuration:callidescope-compare",
  },
  {
    hasLink: false,
    hasOldSection: false,
    name: "codependix",
    target: "configuration:codependix-compare",
  },
  {
    hasLink: false,
    hasOldSection: false,
    name: "coinagerie",
    target: "configuration:coinagerie-compare",
  },
  {
    hasLink: false,
    hasOldSection: false,
    name: "normalization",
    target: "integration:normalization-compare",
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

export const NOT_AN_OUTCOME_MESSAGE =
  "❌ COMPARISON_BUILD_OUTCOME must be a step's outcome: success, failure, cancelled or skipped";

export const NOT_A_MERGE_MESSAGE =
  "❌ HEAD is not a merge commit, so its first parent is not the base to compare the pull request with";

/** In the comment, where the build that sizes are read from failed. */
export const BUILD_FAILED_NOTE =
  "⚠️ Sizes may not all have been compared: this comparison's build failed.";

/** The newest run's baseline query, as `gh` arguments. */
export const buildFindBaselineArguments = (
  repository: string,
  artifact: string,
): string[] => [
  "api",
  `repos/${repository}/actions/artifacts?name=${artifact}&per_page=30`,
  '--jq=[.artifacts[] | select(.expired == false and .workflow_run.head_branch == "main")][0].workflow_run.id',
];

/** A tool with nothing stored on `main` yet. */
export const missingBaseline = (tool: string): FetchedBaseline => ({
  kind: "none",
  line: `ℹ️ No ${tool} baseline from main to compare against yet.`,
  note: `⚠️ Sizes were not compared: \`main\` has no ${tool} baseline yet.`,
});

/** A baseline that could not be fetched; the report goes on without. */
export const failedBaseline = (
  tool: string,
  reason: string,
): FetchedBaseline => ({
  kind: "none",
  line: `::warning::Reporting without a ${tool} baseline: ${reason}`,
  note: `⚠️ Sizes were not compared: \`main\`'s ${tool} baseline could not be fetched.`,
});

/** Says which run the baseline came from, or why there is none. */
export const describeBaseline = (
  tool: string,
  baseline: FetchedBaseline,
): string =>
  baseline.kind === "found"
    ? `📥 Comparing against the ${tool} baseline of ${baseline.url}`
    : baseline.line;

/** Refuses a tool that is not listed, naming those that are. */
export const unknownToolMessage = (tool: string): string =>
  `❌ ${tool} is no tool with a comparison to comment; name one of: ${COMPARISON_TOOLS.map(({ name }) => name).join(", ")}`;

/** Reports a comparison that failed; its own output says why. */
export const compareFailedMessage = (tool: string): string =>
  `❌ Comparing ${tool} failed`;

/** The hidden line that finds a tool's comment again. */
export const buildMarker = (tool: string): string => `<!-- ${tool}-compare -->`;

/** The most a report may hold, beside marker and note. */
export const maximumReportCharacters = (tool: string, note = ""): number =>
  MAXIMUM_COMMENT_CHARACTERS -
  buildMarker(tool).length -
  1 -
  (note === "" ? 0 : note.length + 2);

/** A report cut at the end of a line, with a note, when over a limit. */
export const shortenReport = (report: string, limit: number): string => {
  if (report.length <= limit) {
    return report;
  }

  const head = report.slice(0, Math.max(0, limit - SHORTENED_NOTE.length));

  return `${head.slice(0, Math.max(0, head.lastIndexOf("\n")))}${SHORTENED_NOTE}`;
};

/** The report, shortened to fit, then any note. */
export const fitReport = (report: string, tool: string, note = ""): string =>
  [shortenReport(report, maximumReportCharacters(tool, note)), note]
    .filter(Boolean)
    .join("\n\n");

/** What an earlier comment says once nothing changes. */
export const unchangedComment = (tool: string): string =>
  `✅ This pull request no longer changes anything ${tool} measures.`;

/** The comment's body; only a fully measured report claims nothing changes. */
export const composeComment = (
  tool: string,
  report: string,
  note: string,
): string => {
  // A note alone would not say which tool, or what became of the list.
  const empty = note
    ? `✅ Nothing else ${tool} measures changed.`
    : unchangedComment(tool);

  return fitReport(report || empty, tool, note);
};

/** Says why nothing was commented. */
export const nothingChangedMessage = (tool: string, note: string): string =>
  note
    ? `ℹ️ No comment, as the ${tool} report is empty. ${note}`
    : `ℹ️ Nothing ${tool} measures changed, so there is no comment.`;

/** Reports the comment written. */
export const commentedMessage = (tool: string, pullRequest: string): string =>
  `💬 Commented the ${tool} comparison on pull request ${pullRequest}.`;

/** Warns that the token may not comment. */
export const refusedCommentMessage = (reason: string): string =>
  `::warning::Could not comment on the pull request: ${reason}`;
