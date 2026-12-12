import type { Facet } from "../../../prompt/prompt.types";
import type { StoredAffirmation } from "../../affirmation-graph.types";
import type { PendingFacet, WrittenAffirmation } from "./grammar-branch.types";

// 🌎 Public Functions

/** The facets no kept line was written for yet, with their positions, in the grammar's facet order. */
export function pendingFacets(
  facets: readonly Facet[],
  kept: readonly WrittenAffirmation[],
): PendingFacet[] {
  const covered = new Set(kept.map(({ facetIndex }) => facetIndex));

  return facets.flatMap((facet, index) =>
    covered.has(index) ? [] : [{ facet, index }],
  );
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
