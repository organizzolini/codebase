import path from "node:path";

import { z } from "zod";

import type { PlacedProject } from "./project-moves.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The files that name a project, the first that does winning. */
export const MANIFEST_NAMES: readonly string[] = [
  "project.json",
  "package.json",
];

/** The part of a manifest that names its project. */
export const manifestSchema = z.object({ name: z.string().min(1) });

/** Orders the folders above one file; `.` is above them all. */
export const depthOf = (folder: string): number =>
  folder === "." ? 0 : folder.length;

/** The folder a manifest makes a project; none for any other file. */
export const folderOfManifest = (file: string): string | undefined =>
  MANIFEST_NAMES.includes(path.posix.basename(file))
    ? path.posix.dirname(file)
    : undefined;

/** How surely two projects are one, from 0 when they are not. */
export const likenessOf = (
  before: PlacedProject,
  after: PlacedProject,
  hasMoved: boolean,
): number => {
  const isSameFolder = before.root === after.root;
  // Two nameless projects are alike only in one folder.
  const isNamed =
    before.name === after.name && (before.name !== undefined || isSameFolder);

  // A folder alone proves nothing: another project may have taken it.
  if (!isNamed && !hasMoved) return 0;

  // A kept name is surest, then the same folder, then where files moved.
  return (isNamed ? 4 : 0) + (isSameFolder ? 2 : 0) + (hasMoved ? 1 : 0);
};
