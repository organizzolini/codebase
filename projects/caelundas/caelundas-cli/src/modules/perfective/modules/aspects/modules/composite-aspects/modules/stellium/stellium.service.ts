import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { symbolByStellium } from "../../../../symbol-aspects.constants";
import { AspectEventFormattingService } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";

import {
  LARGEST_NAMED_STELLIUM,
  MINIMUM_STELLIUM_BODIES,
  stelliumNameBySize,
} from "./stellium.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type {
  AspectBodies,
  CompositeAspectDetectorArguments,
} from "../../../../aspects.types";
import type { StelliumPhase } from "./stellium.types";
import type { Moment } from "moment-timezone";

/**
 * Detects stellium configurations — concentrations of 3 or more bodies in close conjunction.
 *
 * Finds the maximal cliques of the conjunction graph, so a stellium is
 * reported even when a body outside it is conjunct with only some of it, then
 * dates each clique's forming and dissolving.
 */
@Injectable()
export class StelliumService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(AspectGraphService)
    private readonly aspectGraphService: AspectGraphService,
    @Inject(AspectEventFormattingService)
    private readonly aspectEventFormattingService: AspectEventFormattingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds each body's set of conjunct neighbors.
   */
  private buildConjunctionNeighbors(
    conjunctions: AspectBodies[],
  ): Map<Body, Set<Body>> {
    const neighbors = new Map<Body, Set<Body>>();
    for (const { bodies } of conjunctions) {
      const [first, second] = bodies;
      neighbors.set(first, (neighbors.get(first) ?? new Set()).add(second));
      neighbors.set(second, (neighbors.get(second) ?? new Set()).add(first));
    }
    return neighbors;
  }

  /** Builds the event of a stellium forming or dissolving. */
  private buildStelliumEvent(
    bodies: Body[],
    phase: StelliumPhase,
    timestamp: Moment,
  ): DetectedCalendarEvent {
    const namedSize = Math.min(bodies.length, LARGEST_NAMED_STELLIUM);
    const stelliumName = stelliumNameBySize[namedSize];
    if (stelliumName === undefined) {
      throw new Error(`No stellium symbol for ${bodies.length} bodies`);
    }

    return this.aspectEventFormattingService.buildCompoundBoundaryEvent({
      bodies,
      name: "stellium",
      phase,
      symbol: symbolByStellium[stelliumName],
      tags: ["Stellium", `${namedSize} Body`],
      timestamp,
    });
  }

  /**
   * Extends `clique` with every candidate in turn, skipping the pivot's
   * neighbors, and collects each clique that no excluded body could extend.
   */
  private extendCliques(args: {
    candidates: Set<Body>;
    clique: Body[];
    excluded: Set<Body>;
    found: Body[][];
    neighbors: Map<Body, Set<Body>>;
  }): void {
    const { candidates, clique, excluded, found, neighbors } = args;
    const neighborsOf = (body: Body): Set<Body> =>
      neighbors.get(body) ?? new Set();
    const pivot = _.maxBy(
      [...candidates, ...excluded],
      (body) => [...candidates].filter((c) => neighborsOf(body).has(c)).length,
    );
    if (pivot === undefined) {
      found.push(clique);
      return;
    }

    const pivotNeighbors = neighborsOf(pivot);
    for (const body of [...candidates].filter((c) => !pivotNeighbors.has(c))) {
      const bodyNeighbors = neighborsOf(body);
      this.extendCliques({
        candidates: new Set(
          [...candidates].filter((c) => bodyNeighbors.has(c)),
        ),
        clique: [...clique, body],
        excluded: new Set([...excluded].filter((c) => bodyNeighbors.has(c))),
        found,
        neighbors,
      });
      candidates.delete(body);
      excluded.add(body);
    }
  }

  /**
   * Finds maximal cliques of three or more mutually conjunct bodies in the conjunction graph.
   */
  private findStelliumCliques(conjunctions: AspectBodies[]): Body[][] {
    const neighbors = this.buildConjunctionNeighbors(conjunctions);
    const found: Body[][] = [];
    this.extendCliques({
      candidates: new Set(neighbors.keys()),
      clique: [],
      excluded: new Set(),
      found,
      neighbors,
    });
    return found
      .filter((clique) => clique.length >= MINIMUM_STELLIUM_BODIES)
      .map((clique) => this.aspectGraphService.canonicalBodyOrder(clique));
  }

  /**
   * Finds one snapshot's stelliums, keyed by their canonical bodies.
   */
  private findStelliumsByKey(
    aspectBodies: AspectBodies[],
  ): Map<string, Body[]> {
    const conjunctions = this.aspectGraphService
      .unionAspectBodies(aspectBodies, [])
      .filter(({ aspect }) => aspect === "conjunct");
    if (conjunctions.length < MINIMUM_STELLIUM_BODIES) return new Map();
    return new Map(
      this.findStelliumCliques(conjunctions).map((bodies) => [
        bodies.join("-"),
        bodies,
      ]),
    );
  }

  /**
   * Lists the stelliums of `stelliums` that `others` does not hold.
   */
  private missingFrom(
    stelliums: Map<string, Body[]>,
    others: Map<string, Body[]>,
  ): Body[][] {
    return [...stelliums]
      .filter(([key]) => !others.has(key))
      .map(([, bodies]) => bodies);
  }

  // 🌎 Public Methods

  /**
   * The stelliums, maximal cliques of three or more bodies all in conjunction,
   * that formed or dissolved between two snapshots of the aspects.
   */
  detect(args: CompositeAspectDetectorArguments): DetectedCalendarEvent[] {
    const { currentAspectBodies, minute, previousAspectBodies } = args;
    const previous = this.findStelliumsByKey(previousAspectBodies);
    const current = this.findStelliumsByKey(currentAspectBodies);

    return [
      ...this.missingFrom(current, previous).map((bodies) =>
        this.buildStelliumEvent(bodies, "forming", minute),
      ),
      ...this.missingFrom(previous, current).map((bodies) =>
        this.buildStelliumEvent(bodies, "dissolving", minute),
      ),
    ];
  }
}
