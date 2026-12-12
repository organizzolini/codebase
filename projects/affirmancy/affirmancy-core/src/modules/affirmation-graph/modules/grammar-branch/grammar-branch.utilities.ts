import type { Facet } from "../../../prompt/prompt.types";
import type { StoredAffirmation } from "../../affirmation-graph.types";
import type { WrittenAffirmation } from "./grammar-branch.types";

// 🌎 Public Functions

/** The positions of the facets no kept line was written for yet, in the grammar's facet order. */
export function pendingFacetIndexes(
  facets: readonly Facet[],
  kept: readonly WrittenAffirmation[],
): number[] {
  const covered = new Set(kept.map(({ facetIndex }) => facetIndex));

  return facets.flatMap((_facet, index) => (covered.has(index) ? [] : [index]));
}

/** Replaces each stored affirmation whose id is in the update, in place, and appends the ids that are new. */
export function upsertStoredAffirmations(
  current: readonly StoredAffirmation[],
  update: readonly StoredAffirmation[],
): StoredAffirmation[] {
  const updatesById = new Map(update.map((entry) => [entry.id, entry]));
  const knownIds = new Set(current.map(({ id }) => id));

  return [
    ...current.map((entry) => updatesById.get(entry.id) ?? entry),
    ...[...updatesById.values()].filter(({ id }) => !knownIds.has(id)),
  ];
}

// 🔏 Private Functions
