import type { StoredAffirmation } from "../../affirmation-graph.types";

// 🏷️ Types

/** A write asking for its turn, with the facets it draws on. */
export interface FacetTurn {
  readonly facetNames: readonly string[];
  /** Ends the wait when another write of the run failed. */
  readonly fail: (error: unknown) => void;
  readonly start: () => void;
}

/** One run's turns and the affirmations written in them. */
export interface FacetTurns {
  /** Every affirmation stored so far, as it reads now. */
  affirmations: readonly StoredAffirmation[];
  readonly running: Set<FacetTurn>;
  /** In the order they asked. */
  readonly waiting: Set<FacetTurn>;
}

/** The part of a write's result the turns keep. */
export interface FacetTurnUpdate {
  readonly storedAffirmations: readonly StoredAffirmation[];
}
