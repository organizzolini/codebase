import path from "node:path";

import type {
  ProjectSelection,
  SelectionMatch,
} from "../side-measurement/side-measurement.types";
import type { Moves, Side } from "@codebase/processes";

// 🔐 Private Constants

// 🔑 Public Constants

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

/** Neither side holds a project, which would read as no change. */
export class NothingComparedError extends Error {
  // 🏗 Dependency Injection

  constructor() {
    super(
      "❌ neither side holds a project to compare, so nothing was measured. A project is one Nx finds, by its project.json or package.json.",
    );
    this.name = "NothingComparedError";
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
 * The folders each side covers: those its own matches name, and on the after side where those of the before went. An optional entry may match none.
 */
export const unionMatches = (
  matches: Record<Side, readonly SelectionMatch[]>,
  moves: Moves,
  optional: readonly string[] = [],
): Record<Side, string[]> => {
  const matched = [...matches.after, ...matches.before];
  const isNamed = (name: string): boolean =>
    optional.includes(name) ||
    matched.some(({ entry, roots }) => entry === name && roots.length > 0);
  const unmatched = new Set(
    matched.map(({ entry }) => entry).filter((entry) => !isNamed(entry)),
  );

  if (unmatched.size > 0) throw new MissingComparedProjectError([...unmatched]);

  // A folder's own name asks for the project there now, not the deleted one.
  const before = matches.before.flatMap(({ entry, roots }) =>
    roots.filter(
      (root) => root !== entry || !moves.has(root) || moves.get(root),
    ),
  );

  return {
    after: [
      ...matches.after.flatMap(({ roots }) => roots),
      ...before.flatMap((root) =>
        moves.has(root) ? (moves.get(root) ?? []) : root,
      ),
    ],
    before,
  };
};
