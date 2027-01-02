import { VALUES_GLOB } from "../push-images/push-images.constants";
import { RELEASED_COMMIT_TRAILER } from "../tag-packages/tag-packages.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every release, newest first, generated and never edited by hand. */
export const CHANGELOG_FILE = "CHANGELOG.md";

/** What the changelog opens with, above the newest release. */
export const CHANGELOG_TITLE = `# Changelog

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.`;

/** Where one release's notes end and the next release's begin. */
export const RELEASE_HEADING = /^(?=## )/mv;

/** Files the release steps write, as globs: no miss fails `git add`. */
export const RELEASED_FILE_PATTERNS = [
  CHANGELOG_FILE,
  "package.json",
  "pnpm-lock.yaml",
  // One glob per grouping folder, since `projects/*/*/package.json` would
  // match a built `dist`.
  "projects/caelundas/*/documentation/CHANGELOG.md",
  "projects/caelundas/*/package.json",
  // The Postgres image reads its tag from this version. Left out, the next
  // release writes the old tag back and Postgres loses its new extensions.
  "projects/common/persistence/documentation/CHANGELOG.md",
  "projects/common/persistence/package.json",
  "projects/enumerrans/*/documentation/CHANGELOG.md",
  "projects/enumerrans/*/package.json",
  "projects/lexico/*/documentation/CHANGELOG.md",
  "projects/lexico/*/package.json",
  "projects/meanderaw/*/documentation/CHANGELOG.md",
  "projects/meanderaw/*/package.json",
  "projects/ic-suite/*/*/documentation/CHANGELOG.md",
  "projects/ic-suite/*/*/package.json",
  // Image tags 🐳 Push Images wrote, so Argo CD syncs to images that exist.
  VALUES_GLOB,
];

export const NOTHING_MESSAGE = "✅ Nothing to release";

/** Names the release, and the merged commit its tags go on. */
export const releaseCommitMessage = (
  merged: string,
  version: string | undefined,
): string =>
  `chore(release): 🔖 tag ${version === undefined ? "packages" : `codebase ${version}`}\n\n${RELEASED_COMMIT_TRAILER}: ${merged}`;
