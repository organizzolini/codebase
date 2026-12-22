import type {
  changedFileSchema,
  pullRequestSchema,
  screenshotsModeSchema,
} from "./pull-request-screenshots.constants";
import type { z } from "zod";

// 🏷️ Types

/** One file a pull request changes. */
export type ChangedFile = z.infer<typeof changedFileSchema>;

/** The parts of a pull request the screenshots are written from. */
export type PullRequest = z.infer<typeof pullRequestSchema>;

/** Whether to report what is wrong, or to post the screenshots. */
export type ScreenshotsMode = z.infer<typeof screenshotsModeSchema>;

/** Lines to print, and the exit code to end with. */
export interface ScreenshotsOutcome {
  readonly exitCode: number;
  readonly lines: readonly string[];
}

/** A pull request's screenshots, and the description they call for. */
export interface ScreenshotsState {
  readonly body: string;
  readonly endpoint: string;
  readonly files: readonly ChangedFile[];
  readonly rewritten: string;
  readonly screenshots: readonly ChangedFile[];
  readonly shown: readonly ScreenshotView[];
  /** Every file under a screenshots folder once the pull request merges. */
  readonly tree: readonly string[];
}

/** One screen, and the addresses of its images. */
export interface ScreenshotView {
  after?: string;
  before?: string;
  readonly name: string;
  readonly path: string;
  previous?: string;
}
