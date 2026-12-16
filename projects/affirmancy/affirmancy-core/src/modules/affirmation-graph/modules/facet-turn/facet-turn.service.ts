import { Injectable } from "@nestjs/common";

import { AFFIRMATION_MAXIMUM_CONCURRENCY } from "../../affirmation-graph.constants";
import { FacetAssignmentService } from "../facet-assignment/facet-assignment.service";
import { upsertStoredAffirmations } from "../grammar-branch/grammar-branch.utilities";

import type { StoredAffirmation } from "../../affirmation-graph.types";
import type {
  FacetSwap,
  FacetSwapRequest,
  FacetTurn,
  FacetTurns,
  FacetTurnUpdate,
} from "./facet-turn.types";

/** Gives a run's writes their turns, never two on one facet at once, so each sees what was already written from its facets. */
@Injectable()
export class FacetTurnService {
  // 🏗 Dependency Injection

  constructor(private readonly facetAssignment: FacetAssignmentService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Fails every waiting write with the error that ended the run. */
  private failWaiting(turns: FacetTurns, error: unknown): void {
    for (const turn of turns.waiting) {
      turn.fail(error);
    }

    turns.waiting.clear();
  }

  /** Starts each waiting write whose facets are free, in order, while there is room. */
  private startWaiting({ running, waiting }: FacetTurns): void {
    for (const turn of waiting) {
      const busy = new Set(
        [...running].flatMap(({ facetNames }) => facetNames),
      );

      if (
        running.size < AFFIRMATION_MAXIMUM_CONCURRENCY &&
        !turn.facetNames.some((name) => busy.has(name))
      ) {
        waiting.delete(turn);
        running.add(turn);
        turn.start();
      }
    }
  }

  /** Waits until none of the facets is being written from and there is room. */
  private async waitForTurn(
    turns: FacetTurns,
    facetNames: readonly string[],
  ): Promise<FacetTurn> {
    return new Promise((resolve, reject) => {
      const turn: FacetTurn = {
        facetNames,
        fail: reject,
        start: () => {
          resolve(turn);
        },
      };

      turns.waiting.add(turn);
      this.startWaiting(turns);
    });
  }

  // 🌎 Public Methods

  /** The turns of one run, with nothing written yet. */
  openTurns(): FacetTurns {
    return {
      affirmations: [],
      running: new Set(),
      stuckNames: new Set(),
      swappedNames: [],
      waiting: new Set(),
    };
  }

  /** The items in a random order, so the same grammars are not always last to a shared facet. */
  shuffle<Item>(items: readonly Item[]): Item[] {
    return items
      .map((item) => ({ item, position: Math.random() }))
      .toSorted((first, second) => first.position - second.position)
      .map(({ item }) => item);
  }

  /** Gives a running write the least-used facet that no write has and none got stuck on; none when there is no such facet. */
  swapFacet(
    turns: FacetTurns,
    turn: FacetTurn,
    { facets, plan, stuckName }: FacetSwapRequest,
  ): FacetSwap | undefined {
    turns.stuckNames.add(stuckName);

    const used = [
      ...plan.flat().map(({ name }) => name),
      ...turns.swappedNames,
    ];
    const [freeName] = this.facetAssignment.reserveFacets(
      facets.map(({ name }) => ({
        count: used.filter((usedName) => usedName === name).length,
        facetName: name,
      })),
      1,
      [
        ...turns.stuckNames,
        ...[...turns.running].flatMap(({ facetNames }) => facetNames),
      ],
    );
    const facet = facets.find(({ name }) => name === freeName);

    if (facet === undefined) {
      return undefined;
    }

    turn.facetNames = turn.facetNames.map((name) =>
      name === stuckName ? facet.name : name,
    );
    turns.swappedNames.push(facet.name);
    this.startWaiting(turns);

    return { affirmations: turns.affirmations, facet };
  }

  /** Runs a write in its turn over the affirmations stored so far, and adds what it stored for the writes after it. */
  async takeTurn<Update extends FacetTurnUpdate>(
    turns: FacetTurns,
    facetNames: readonly string[],
    write: (
      affirmations: readonly StoredAffirmation[],
      turn: FacetTurn,
    ) => Promise<Update>,
  ): Promise<Update> {
    const turn = await this.waitForTurn(turns, facetNames);

    try {
      const update = await write(turns.affirmations, turn);

      turns.affirmations = upsertStoredAffirmations(
        turns.affirmations,
        update.storedAffirmations,
      );

      return update;
    } catch (error) {
      this.failWaiting(turns, error);
      throw error;
    } finally {
      turns.running.delete(turn);
      this.startWaiting(turns);
    }
  }
}
