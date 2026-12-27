import path from "node:path";

import type {
  ProjectSelection,
  SelectionMatch,
} from "../side-measurement/side-measurement.types";
import type { Side } from "@codebase/processes";

// 🔐 Private Constants

// 🔑 Public Constants

/** Node flags for each side: a whole workspace outgrows Node's default heap. */
export const SIDE_NODE_FLAGS: readonly string[] = ["--max-old-space-size=4096"];

/** Prefixes temporary folders, so later runs sweep a killed run's. */
export const SIDE_PREFIX = "codependix-compare-";

/** The script each side's process runs. */
export const SIDE_SCRIPT = "@codependix/core/side";

/** `--projects` and `--tags` that hold only separators, which would compare all. */
export class EmptySelectionError extends Error {
  // 🏗 Dependency Injection

  constructor() {
    super("❌ --projects and --tags name no project");
    this.name = "EmptySelectionError";
  }
}

/** Neither side holds a project a selection entry names. */
export class MissingComparedProjectError extends Error {
  // 🏗 Dependency Injection

  constructor(entries: readonly string[]) {
    super(`❌ neither side holds a project matching ${entries.join(", ")}`);
    this.name = "MissingComparedProjectError";
  }
}

/** Points Nx at one side alone, dropping every inherited `NX_` variable. */
export const isolateNxEnvironment = (
  environment: NodeJS.ProcessEnv,
  workspaceRoot: string,
): NodeJS.ProcessEnv => {
  // A surrounding Nx task sets several that name the checkout.
  const inherited = Object.entries(environment).filter(
    ([name]) => !name.startsWith("NX_"),
  );
  // Unset, Nx shares a cache between checkouts of one repository.
  const cache = path.join(workspaceRoot, ".nx");

  return {
    ...Object.fromEntries(inherited),
    NX_CACHE_DIRECTORY: path.join(cache, "cache"),
    NX_DAEMON: "false",
    NX_WORKSPACE_DATA_DIRECTORY: path.join(cache, "workspace-data"),
    NX_WORKSPACE_ROOT_PATH: workspaceRoot,
  };
};

/** Refuses a selection that was given and names nothing. */
export const refuseEmptySelection = ({
  projects,
  tags,
}: ProjectSelection): void => {
  if (projects === undefined && tags === undefined) return;

  const entries = `${projects ?? ""},${tags ?? ""}`.split(",");

  if (entries.every((entry) => entry.trim() === "")) {
    throw new EmptySelectionError();
  }
};

/**
 * The folders both sides' matches name, the before side's under their new paths. An optional entry may match none; when nothing else does, they stand for themselves, covering nothing.
 */
export const unionMatches = (
  matches: Record<Side, readonly SelectionMatch[]>,
  moves: ReadonlyMap<string, string>,
  optional: readonly string[] = [],
): string[] => {
  const matched = [
    ...matches.after,
    ...matches.before.map(({ entry, roots }) => ({
      entry,
      roots: roots.map((root) => moves.get(root || ".") ?? root),
    })),
  ];
  const isNamed = (name: string): boolean =>
    optional.includes(name) ||
    matched.some(({ entry, roots }) => entry === name && roots.length > 0);
  const unmatched = new Set(
    matched.map(({ entry }) => entry).filter((entry) => !isNamed(entry)),
  );

  if (unmatched.size > 0) throw new MissingComparedProjectError([...unmatched]);

  const roots = [...new Set(matched.flatMap((match) => match.roots))];

  // No folder at all would read as every folder.
  return roots.length > 0 ? roots : [...optional];
};
