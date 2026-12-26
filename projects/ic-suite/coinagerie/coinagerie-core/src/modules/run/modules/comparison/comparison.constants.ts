import path from "node:path";

import type {
  ProjectDefinition,
  RedefinedDefinition,
} from "./comparison.types";
import type {
  MeasuredProject,
  RedefinedWord,
  WordListing,
} from "@coinagerie/interface";

// 🔐 Private Constants

/** The files marking a folder as a project. */
const MANIFEST_NAMES = ["project.json", "package.json"] as const;

// 🔑 Public Constants

/** Orders two different keys by code unit, alike everywhere. */
export const compareKeys = (first: string, second: string): number =>
  first < second ? -1 : 1;

/** A definition as compared and shown: white space collapsed. */
export const collapse = (definition: string): string =>
  definition.replaceAll(/\s+/gu, " ").trim();

/** A project's folder after the renames its manifest went through. */
export const followProject = (
  root: string,
  renames: ReadonlyMap<string, string>,
): string => {
  for (const manifest of MANIFEST_NAMES) {
    const moved = renames.get(path.posix.join(root, manifest));

    if (moved !== undefined) return path.posix.dirname(moved);
  }

  return root;
};

/** The projects of each definition, in the order first met. */
export const listByDefinition = (
  entries: readonly ProjectDefinition[],
): WordListing[] =>
  [...new Set(entries.map(({ definition }) => definition))].map(
    (definition) => ({
      definition,
      projects: entries
        .filter((entry) => entry.definition === definition)
        .map(({ project }) => project),
    }),
  );

/** One entry for each change of definition, listing its projects. */
export const listRedefinitions = (
  word: string,
  entries: readonly RedefinedDefinition[],
): RedefinedWord[] => {
  const changes = new Map<string, RedefinedWord & { projects: string[] }>();

  for (const { after, before, project } of entries) {
    const key = JSON.stringify([before, after]);
    const change = changes.get(key) ?? { after, before, projects: [], word };
    change.projects.push(project);
    changes.set(key, change);
  }

  return [...changes.values()];
};

/** Each project's name after, by its folder. */
export const nameByRoot = (
  projects: readonly MeasuredProject[],
): ReadonlyMap<string, string> =>
  new Map(projects.map(({ name, root }) => [root, name]));
