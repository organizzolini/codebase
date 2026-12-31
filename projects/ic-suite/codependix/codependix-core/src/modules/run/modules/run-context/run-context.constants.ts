import path from "node:path";

import { InputError } from "@codependix/interface";

import type { ResolvedCodependixSelection } from "@codependix/input";

// 🔐 Private Constants

// 🔑 Public Constants

/** Unmatched `--projects` or `--tags` selection; refused, not run. */
export const emptySelectionError = (
  selection: ResolvedCodependixSelection,
): InputError => {
  const patterns = [
    ...(selection.projects.length > 0
      ? [`--projects ${selection.projects.join(",")}`]
      : []),
    ...(selection.tags.length > 0
      ? [`--tags ${selection.tags.join(",")}`]
      : []),
  ];

  return new InputError(
    `${patterns.join(" and ")} matched no project, so there is nothing to judge or draw.`,
  );
};

/** A workspace without a project; refused as an unmatched selection is. */
export const noProjectError = (workingDirectory: string): InputError =>
  new InputError(
    `Nx found no project in ${workingDirectory}, so there is nothing to judge or draw.`,
  );

/** A project's folder from the workspace root, which is `.` itself. */
export const describeRoot = (
  workingDirectory: string,
  { absoluteRoot }: { readonly absoluteRoot: string },
): string =>
  path.relative(workingDirectory, absoluteRoot).replaceAll("\\", "/") || ".";
