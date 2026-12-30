import { execFileSync } from "node:child_process";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

import { GIT_LOCATION_VARIABLES } from "../src/index";

/** Ten lines, so one edit still reads as a rename. */
export const LINES =
  "one\ntwo\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\n";

/** Commits everything in the working tree. */
export function commit(directory: string): void {
  git(directory, "add", "--all");
  git(directory, "commit", "--allow-empty", "--message", "change");
}

/** A repository whose `main` holds `files`, checked out on a branch off it. */
export function createRepository(files: Record<string, string>): string {
  const root = createTemporaryDirectory("snapshots");

  git(root, "init", "--initial-branch", "main");
  git(root, "config", "user.name", "Test");
  git(root, "config", "user.email", "test@example.com");
  git(root, "config", "commit.gpgsign", "false");
  writeFileTree(root, files);
  commit(root);
  git(root, "switch", "--create", "branch");

  return root;
}

/** Runs git in a test repository, clear of the variables a hook would set. */
export function git(directory: string, ...args: string[]): string {
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !GIT_LOCATION_VARIABLES.has(name),
    ),
  );

  return execFileSync("git", ["-C", directory, ...args], {
    encoding: "utf8",
    env: environment,
    stdio: "pipe",
  });
}
