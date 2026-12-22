import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

export const screenshotsModeSchema = z.enum(["check", "write"]);

export const changedFileSchema = z.object({
  filename: z.string(),
  status: z.string(),
});

/** Every page of a pull request's changed files. */
export const changedFilePagesSchema = z.array(z.array(changedFileSchema));

export const pullRequestSchema = z.object({
  base: z.object({
    repo: z.object({ html_url: z.string() }),
    sha: z.string(),
  }),
  body: z.string().nullable(),
  head: z.object({ sha: z.string() }),
});

export const comparisonSchema = z.object({
  merge_base_commit: z.object({ sha: z.string() }),
});

/** The section the screenshots open, as the template spells it. */
export const TESTING_HEADING_PATTERN = /^## 🧪 Testing[ \t]*$/mu;

export const BLOCK_START = "<!-- screenshots:start -->";

export const BLOCK_END = "<!-- screenshots:end -->";

/** The posted block and the blank lines following; compliance matches it too. */
export const BLOCK_PATTERN =
  /^<!-- screenshots:start -->$[\s\S]*?^<!-- screenshots:end -->$\n*/gmu;

/** A file in a project's screenshots folder. */
export const SCREENSHOT_PATTERN = /\/documentation\/screenshots\//u;

/** A kebab-case slug, whether it shows before or after, and its format. */
export const SCREENSHOT_NAME_PATTERN =
  /^(?<slug>[a-z0-9]+(?:-[a-z0-9]+)*?)(?:-(?<stage>after|before))?\.(?:gif|jpg)$/u;

/** A file a web application serves or builds from, and its project. */
export const WEB_FILE_PATTERN =
  /^(?<project>projects\/(?:[^/]+\/)*[^/]+-web)\/(?:public|src)\//u;

/** Files under a web application's source that never reach the screen. */
export const UNSEEN_FILE_PATTERN = /\.test\.tsx?$|\/generated\/|\.gen\.ts$/u;

export const PULL_REQUEST_UNSET_MESSAGE =
  "❌ PULL_REQUEST is unset; name the pull request to read";

/** Reports a GitHub request that failed, and what it printed. */
export const requestFailedMessage = (request: string, reason: string): string =>
  `❌ GitHub request failed: ${request}: ${reason}`;

export const NOT_POSTED_MESSAGE =
  "The description does not show the pull request's screenshots at the top of 🧪 Testing. CI posts them; to do it by hand, run: PULL_REQUEST=<number> pnpm exec nx run integration:pull-request-screenshots:write";

/** Reports a web application that changed without showing the result. */
export const missingScreenshotMessage = (project: string): string =>
  `${project} changed with no screenshot: add one to ${project}/documentation/screenshots/`;

/** Reports a screenshot whose file name cannot be posted. */
export const badNameMessage = (path: string): string =>
  `${path} must be a kebab-case name ending in .jpg, or .gif for motion`;

/** Reports a view whose image two files claim. */
export const ambiguousViewMessage = (path: string): string =>
  `${path} has more than one file for the same image: name each view apart`;

/** Reports a before that has nothing to be compared with. */
export const missingAfterMessage = (path: string): string =>
  `${path}-before has no after: add ${path}-after or ${path}`;
