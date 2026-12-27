import path from "node:path";

import type { MissingProjectArguments } from "./boundary-check.types";
import type { CodependixBoundaryLevel } from "@codependix/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** Scope of the whole-workspace Nx graph; findings charge their owners. */
export const WORKSPACE_SCOPE = "workspace";

/** Judging order, cheapest first; Nx reuses a held graph. */
export const BOUNDARY_LEVEL_ORDER = [
  "nxProjects",
  "nestjsModules",
  "typescript",
  "python",
] as const satisfies readonly CodependixBoundaryLevel[];

/** What no project has, for a level that has rules and nothing to judge, and what `exclude` hides. */
export const describeMissingProject = ({
  excludedProjects,
  level,
  projectTsconfigPath,
}: MissingProjectArguments): string => {
  const missing = {
    nestjsModules: "is a NestJS project with a module",
    python: "is a Python project with a .py file",
    typescript: `has a ${projectTsconfigPath} that names a source file`,
  }[level];

  const left =
    excludedProjects.length === 0
      ? ""
      : ` once \`exclude\` leaves out ${excludedProjects.join(", ")}`;

  return `${level} declares rules, but no project of the workspace ${missing}${left}, so none was judged.`;
};

/** Prefix of every V8 stack frame line, once trimmed. */
export const STACK_FRAME_PREFIX = "at ";

/** Line or column number; anchored to avoid backtracking. */
export const FRAME_POSITION = /^\d+$/u;

/** Path segment marking third-party frames, which never name an owner. */
export const NODE_MODULES_SEGMENT = `${path.sep}node_modules${path.sep}`;
