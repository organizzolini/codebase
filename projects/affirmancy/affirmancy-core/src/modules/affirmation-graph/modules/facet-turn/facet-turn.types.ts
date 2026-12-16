import type { Facet } from "../../../prompt/prompt.types";
import type { StoredAffirmation } from "../../affirmation-graph.types";

// 🏷️ Types

/** The facet a write got for a stuck one. */
export interface FacetSwap {
  /** Every affirmation stored so far, the new facet's included. */
  readonly affirmations: readonly StoredAffirmation[];
  readonly facet: Facet;
}

/** What choosing a facet for a stuck one needs. */
export interface FacetSwapRequest {
  readonly facets: readonly Facet[];
  /** The facets each grammar was assigned. */
  readonly plan: readonly (readonly Facet[])[];
  readonly stuckName: string;
}

/** A write asking for its turn, with the facets it draws on. */
export interface FacetTurn {
  /** Changes when the write swaps a facet. */
  facetNames: readonly string[];
  /** Ends the wait when another write of the run failed. */
  readonly fail: (error: unknown) => void;
  readonly start: () => void;
}

/** One run's turns and the affirmations written in them. */
export interface FacetTurns {
  /** Every affirmation stored so far, as it reads now. */
  affirmations: readonly StoredAffirmation[];
  readonly running: Set<FacetTurn>;
  /** The facets a write gave up; no later swap gives them out. */
  readonly stuckNames: Set<string>;
  /** The facets the swaps gave out, one entry per swap. */
  readonly swappedNames: string[];
  /** In the order they asked. */
  readonly waiting: Set<FacetTurn>;
}

/** The part of a write's result the turns keep. */
export interface FacetTurnUpdate {
  readonly storedAffirmations: readonly StoredAffirmation[];
}
