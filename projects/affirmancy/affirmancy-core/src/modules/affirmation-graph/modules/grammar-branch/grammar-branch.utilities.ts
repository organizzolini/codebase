import type { StoredAffirmation } from "../../affirmation-graph.types";

// 🌎 Public Functions

// A utility, not a service method, because the state reducer in `affirmation-graph.constants.ts` calls it when that module loads, before any service can be injected.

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
