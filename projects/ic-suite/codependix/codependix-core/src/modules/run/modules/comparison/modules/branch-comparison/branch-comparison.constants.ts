import { followProject } from "../../comparison.constants";

import type {
  ProjectSelection,
  SelectionMatch,
} from "../measurement/measurement.types";
import type { Side } from "@codebase/processes";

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

/** A side that could not be measured. */
export class UnmeasuredSideError extends Error {
  // 🏗 Dependency Injection

  constructor(failures: readonly string[]) {
    super(failures.join("\n"));
    this.name = "UnmeasuredSideError";
  }
}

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

/** The folders both sides' matches name, the before side's under their new paths. */
export const unionMatches = (
  matches: Record<Side, readonly SelectionMatch[]>,
  renames: ReadonlyMap<string, string>,
): string[] => {
  const moved = matches.before.map(({ entry, roots }) => ({
    entry,
    roots: roots.map((root) => followProject({ name: root, root }, renames)),
  }));
  const named = new Map<string, string[]>();

  for (const { entry, roots } of [...matches.after, ...moved]) {
    named.set(entry, [...(named.get(entry) ?? []), ...roots]);
  }

  const unmatched = [...named].filter(([, roots]) => roots.length === 0);

  if (unmatched.length > 0) {
    throw new MissingComparedProjectError(unmatched.map(([entry]) => entry));
  }

  return [...new Set([...named.values()].flat())];
};
