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
  const isNamed = before.name === after.name;

  // A name kept in its folder is surest, then a kept name, then moved files.
  if (isNamed && before.root === after.root) return 4;

  return (isNamed && before.name !== undefined ? 2 : 0) + (hasMoved ? 1 : 0);
};
