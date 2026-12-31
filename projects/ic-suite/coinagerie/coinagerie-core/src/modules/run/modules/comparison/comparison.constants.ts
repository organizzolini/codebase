import type {
  ProjectDefinition,
  RedefinedDefinition,
} from "./comparison.types";
import type { RedefinedWord, WordListing } from "@coinagerie/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** Printed when two refs have the same words. */
export const NOTHING_CHANGED = "No words changed.\n";

/** Orders two keys by code unit, alike everywhere. */
export const compareKeys = (first: string, second: string): number =>
  Number(first > second) - Number(first < second);

/** A definition as compared and shown: white space collapsed. */
export const collapse = (definition: string): string =>
  definition.replaceAll(/\s+/gu, " ").trim();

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
