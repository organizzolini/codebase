import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { usePackedSandbox } from "@codebase/testing/end-to-end";

import type {
  CommandResult,
  PackedSandbox,
} from "@codebase/testing/end-to-end";
import type { CodependixConfiguration } from "@codependix/interface";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/** A second commit that changes no project. */
const NOTES = { "notes.md": "None yet.\n" };

/** The packed command, installed, and ways to run it in a workspace. */
export interface PackedCodependix {
  /** Runs the installed binary from `directory`, which is outside the sandbox. */
  readonly codependix: (
    directory: string,
    args: readonly string[],
    environment?: Record<string, string>,
  ) => Promise<CommandResult>;
  /** Links the installed NestJS into a workspace, as an install there would. */
  readonly installNestjs: (directory: string) => void;
  readonly packed: PackedSandbox;
}

/** A project's manifest and its one source file. */
export function projectFiles(
  name: string,
  dependencies: readonly string[],
): Record<string, string> {
  return {
    [`packages/${name}/project.json`]: JSON.stringify({
      implicitDependencies: dependencies,
      name,
    }),
    [`packages/${name}/src/index.ts`]: `export const ${name} = 1;\n`,
    [`packages/${name}/tsconfig.json`]: JSON.stringify({
      include: ["src/**/*.ts"],
    }),
  };
}

/** Installs the packed command before the suite. Call inside `describe`. */
export function usePackedCodependix(): PackedCodependix {
  const packed = usePackedSandbox({
    binary: "codependix",
    packages: [
      "@codependix/core",
      "@codependix/cli",
      "@codependix/input",
      "@codependix/interface",
      "@codependix/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });

  return {
    codependix: async (directory, args, environment = {}) =>
      packed
        .command(path.join(packed.directory, "node_modules/.bin/codependix"), [
          ...args,
          "--config",
          path.join(directory, "codependix.config.json"),
        ])
        .inDirectory(directory)
        .withEnvironment(environment)
        .run(),
    installNestjs: (directory) => {
      fs.rmSync(path.join(directory, "node_modules"), { recursive: true });
      fs.symlinkSync(
        // Where pnpm puts every installed package, NestJS included.
        path.join(packed.directory, "node_modules/.pnpm/node_modules"),
        path.join(directory, "node_modules"),
      );
    },
    packed,
  };
}

/**
 * An Nx workspace with no plugins in a subfolder of its repository, holding what each of two commits writes.
 */
export function writeRepository(
  first: Record<string, string>,
  second: Record<string, string> = NOTES,
  configuration?: Partial<CodependixConfiguration>,
): string {
  const root = createTemporaryDirectory("codependix-packed-repository");
  const directory = path.join(root, "workspace");

  writeFileTree(directory, {
    ".gitignore": "node_modules\n.nx\n",
    "codependix.config.json": JSON.stringify({
      ...configuration,
      projectConfigurationPath: "codependix.config.json",
      projectTsconfigPath: "tsconfig.json",
    }),
    "nx.json": "{}",
    ...first,
  });
  // Git's own variables, set under a hook, would point at this checkout.
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
  );
  const git = (...args: string[]): void => {
    execFileSync("git", ["-C", root, ...args], {
      env: environment,
      stdio: "pipe",
    });
  };
  const commit = (message: string): void => {
    git("add", "--all");
    git("commit", "--quiet", "--message", message);
  };

  git("init", "--initial-branch", "trunk");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  git("config", "commit.gpgsign", "false");
  commit("first");
  // As a clone has it, with a default branch that is not `main`.
  git("update-ref", "refs/remotes/origin/trunk", "HEAD");
  git("symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/trunk");
  writeFileTree(directory, second);
  commit("second");
  // A comparison needs installed packages, which both sides link to.
  writeFileTree(directory, { "node_modules/installed/index.js": "" });

  return directory;
}
