import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import {
  PHASE_WORD_PATTERN,
  aspectBodies as stelliumBodies,
} from "../../../../aspects.constants";
import { symbolByStellium } from "../../../../symbol-aspects.constants";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { ProgressiveCompoundEventService } from "../../../aspects-utilities/modules/progressive-compound-event/progressive-compound-event.service";

import {
  LARGEST_NAMED_STELLIUM,
  MINIMUM_STELLIUM_BODIES,
  stelliumNameBySize,
} from "./stellium.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { Aspect, AspectBodies } from "../../../../aspects.types";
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
    private readonly aspectGraphService: AspectGraphService,
    private readonly progressiveCompoundEventService: ProgressiveCompoundEventService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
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

  /**
   * Builds progressive stellium event.
   */
  private buildProgressiveStelliumEvent(
    forming: DetectedCalendarEvent,
    dissolving: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    return this.progressiveCompoundEventService.buildProgressiveCompoundEvent({
      descriptionCaseInsensitive: true,
      dissolving,
      forming,
    });
  }

  /**
   * Composes stelliums, maximal cliques of 4+ bodies all in conjunction. A stellium forms when its clique appears and dissolves when it breaks.
   */
  private composeStelliums(args: {
    currentAspectBodies: AspectBodies[];
    minute: Moment;
    previousAspectBodies: AspectBodies[];
  }): DetectedCalendarEvent[] {
    const { currentAspectBodies, minute, previousAspectBodies } = args;
    const previousStelliums = this.findStelliumsByKey(previousAspectBodies);
    const currentStelliums = this.findStelliumsByKey(currentAspectBodies);
    const boundaries = [
      ...this.missingFrom(currentStelliums, previousStelliums).map(
        (bodies) => ({ bodies, phase: "forming" as const }),
      ),
      ...this.missingFrom(previousStelliums, currentStelliums).map(
        (bodies) => ({ bodies, phase: "dissolving" as const }),
      ),
    ];
    return boundaries.map(({ bodies, phase }) =>
      this.createStelliumEvent({ bodies, phase, timestamp: minute }),
    );
  }

  /**
   * Create a stellium event.
   */
  private createStelliumEvent(parameters: {
    bodies: Body[];
    phase: StelliumPhase;
    timestamp: Moment;
  }): DetectedCalendarEvent {
    const { bodies, phase, timestamp } = parameters;
    const bodiesCapitalized = bodies.map((b) =>
      this.ephemerisConstantsService.bodyDisplayName(b),
    );
    const bodySymbols = bodies.map((b) => symbolByBody[b]);
    const namedSize = Math.min(bodies.length, LARGEST_NAMED_STELLIUM);
    const stelliumType = `${namedSize}-body`;
    const stelliumName = stelliumNameBySize[namedSize];
    if (stelliumName === undefined) {
      throw new Error(`No stellium symbol for ${bodies.length} bodies`);
    }
    const stelliumSymbol = symbolByStellium[stelliumName];

    const description = `${_.sortBy([...bodiesCapitalized]).join(", ")} stellium ${phase}`;
    const summary = `${stelliumSymbol}${bodySymbols.join("")} ${description.replace(PHASE_WORD_PATTERN, "")}`;

    return {
      description,
      end: timestamp,
      start: timestamp,
      summary,
      tags: [
        "Astronomy",
        "Astrology",
        "Compound Aspect",
        "Stellium",
        _.startCase(stelliumType),
        _.startCase(phase),
        ...bodiesCapitalized,
      ],
    };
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
    if (candidates.size === 0 && excluded.size === 0) {
      found.push(clique);
      return;
    }
    const neighborsOf = (body: Body): Set<Body> =>
      neighbors.get(body) ?? new Set();
    const pivot = _.maxBy(
      [...candidates, ...excluded],
      (body) => [...candidates].filter((c) => neighborsOf(body).has(c)).length,
    );
    const pivotNeighbors = pivot ? neighborsOf(pivot) : new Set<Body>();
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
    const conjunctions =
      this.groupAspectsByType(
        this.aspectGraphService.unionAspectBodies(aspectBodies, []),
      ).get("conjunct") ?? [];
    if (conjunctions.length < MINIMUM_STELLIUM_BODIES) return new Map();
    return new Map(
      this.findStelliumCliques(conjunctions).map((bodies) => [
        bodies.join("-"),
        bodies,
      ]),
    );
  }

  /**
   * Groups aspects by type.
   */
  private groupAspectsByType<T extends AspectBodies>(
    edges: T[],
  ): Map<Aspect, T[]> {
    return this.aspectGraphService.groupAspectsByType(edges);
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

  /**
   * Handles stellium group key.
   */
  private stelliumGroupKey(event: DetectedCalendarEvent): string {
    const planets = _.sortBy(
      event.tags.filter((tag) =>
        stelliumBodies
          .map((b) => this.ephemerisConstantsService.bodyDisplayName(b))
          .includes(tag),
      ),
    );
    const stelliumType = event.tags.find(
      (tag) => tag.includes("Body") && tag !== "Stellium",
    );
    return `${planets.join("-")}_${stelliumType}`;
  }

  // 🌎 Public Methods

  /**
   * Detects stellium patterns from stored 2-body aspect events: maximal cliques of three or more conjunct bodies.
   * @see {@link composeStelliums} for stellium detection logic
   */
  detect(args: {
    currentAspectBodies: AspectBodies[];
    minute: Moment;
    previousAspectBodies: AspectBodies[];
  }): DetectedCalendarEvent[] {
    const { currentAspectBodies, minute, previousAspectBodies } = args;
    return [
      ...this.composeStelliums({
        currentAspectBodies,
        minute,
        previousAspectBodies,
      }),
    ];
  }

  /**
   * Converts instantaneous stellium events into progressive events spanning each stellium's active period.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    const stelliumEvents = events.filter((event) =>
      event.tags.includes("Stellium"),
    );

    const groupedEvents = _.groupBy(stelliumEvents, (event) =>
      this.stelliumGroupKey(event),
    );

    const progressiveEvents: DetectedCalendarEvent[] = [];
    for (const [groupKey, group] of Object.entries(groupedEvents)) {
      const pairs = this.progressiveUtilitiesService.pairCompoundBoundaries(
        group,
        `Stellium ${groupKey}`,
      );
      for (const [forming, dissolving] of pairs) {
        progressiveEvents.push(
          this.buildProgressiveStelliumEvent(forming, dissolving),
        );
      }
    }

    return progressiveEvents;
  }
}
