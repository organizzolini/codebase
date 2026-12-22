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
  }),
  body: z.string().nullable(),
  head: z.object({ sha: z.string() }),
  merge_commit_sha: z.string().nullable(),
});

/** Every file path at one commit. */
export const treeSchema = z.array(z.string());

/** The section the screenshots open, as the template spells it. */
export const TESTING_HEADING_PATTERN = /^## 🧪 Testing[ \t]*$/mu;

export const BLOCK_START = "<!-- screenshots:start -->";

export const BLOCK_END = "<!-- screenshots:end -->";

/** The posted block and the blank lines following; compliance matches it too. */
export const BLOCK_PATTERN =
  /^<!-- screenshots:start -->$[\s\S]*?^<!-- screenshots:end -->$\n*/gmu;

/** A file in a project's screenshots folder. */
export const SCREENSHOT_PATTERN = /\/documentation\/screenshots\//u;

/** Where a screenshot may sit: in the folder, or one folder deeper. */
export const SCREENSHOT_LAYOUT_PATTERN =
  /\/documentation\/screenshots\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)?[^/]+$/u;

/** A capture's time, view, side of a pair, and format. */
export const SCREENSHOT_NAME_PATTERN =
  /^(?<timestamp>20\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3])[0-5]\d[0-5]\dZ)_(?<slug>[a-z0-9]+(?:-[a-z0-9]+)*)(?<!-(?:after|before))(?:_(?<side>after|before))?\.(?:gif|jpg)$/u;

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
  `${project} changed with no screenshot: add a new one to ${project}/documentation/screenshots/`;

/** Reports a file that breaks the screenshots folder's layout. */
export const layoutMessage = (path: string): string =>
  `${path} does not fit documentation/screenshots/: name it <timestamp>_<view>, then _before or _after for a pair, such as 20261222T174229Z_focus-menu_after.jpg, as .jpg or .gif, at most one folder deep`;

/** Reports half of a pair that a pull request adds twice. */
export const repeatedSideMessage = (path: string): string =>
  `${path} is a second file for one side of its view: a pull request pairs one _before with one _after by name`;

/** Reports a before with nothing to be compared with. */
export const missingAfterMessage = (path: string): string =>
  `${path} has no _after of the same view beside it`;
