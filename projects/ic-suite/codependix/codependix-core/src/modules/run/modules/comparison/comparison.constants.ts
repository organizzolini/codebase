import path from "node:path";

import type { MeasuredNode, MeasuredProject } from "@codependix/interface";

// 🔐 Private Constants

/** The files marking a folder as a project. */
const MANIFEST_NAMES = ["project.json", "package.json"] as const;

// 🔑 Public Constants

/** Printed when two refs have the same dependencies. */
export const NOTHING_CHANGED = "No dependencies changed.\n";

/** Orders nodes by name, then by declaring file. */
export const compareNodes = (
  first: MeasuredNode,
  second: MeasuredNode,
): number =>
  first.name.localeCompare(second.name) ||
  (first.file ?? "").localeCompare(second.file ?? "");

/** A project's folder after the renames its manifest went through. */
export const followProject = (
  { root }: MeasuredProject,
  renames: ReadonlyMap<string, string>,
): string => {
  for (const manifest of MANIFEST_NAMES) {
    const moved = renames.get(path.posix.join(root, manifest));

    if (moved !== undefined) return path.posix.dirname(moved);
  }

  return root;
};

/** A node's identity: its name, within the file declaring it. */
export const identifyNode = ({ file, name }: MeasuredNode): string =>
  file === undefined ? name : `${file}#${name}`;
