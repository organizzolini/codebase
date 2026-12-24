import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import {
  PHASE_WORD_PATTERN,
  aspectBodies as quintupleAspectBodies,
} from "../../../../aspects.constants";
import { symbolByQuintupleAspect } from "../../../../symbol-aspects.constants";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { CompoundPhaseService } from "../../../aspects-utilities/modules/compound-phase/compound-phase.service";
import { ProgressiveCompoundEventService } from "../../../aspects-utilities/modules/progressive-compound-event/progressive-compound-event.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type {
  Aspect,
  AspectBodies,
  AspectPhase,
  QuintupleAspect,
} from "../../../../aspects.types";
import type {
  BuildQuintupleEventParameters,
  ComposePentagramsArguments,
  GetQuintupleAspectEventArguments,
} from "./quintuple-aspects.types";
import type { Moment } from "moment-timezone";

/** Event building and pattern detection helpers for {@link QuintupleAspectsService}. */
@Injectable()
export class QuintupleAspectsComposerService {
  // 🏗 Dependency Injection

  constructor(
    private readonly mathService: MathService,
    private readonly compoundPhaseService: CompoundPhaseService,
    private readonly progressiveCompoundEventService: ProgressiveCompoundEventService,
    private readonly aspectGraphService: AspectGraphService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Emits a pentagram boundary event when exactly five ordered bodies are available.
   */
  buildPentagramEvent(
    pentagramBodies: Body[],
    phase: AspectPhase,
    eventMinute: Moment,
  ): DetectedCalendarEvent | null {
    const body1 = pentagramBodies[0];
    const body2 = pentagramBodies[1];
    const body3 = pentagramBodies[2];
    const body4 = pentagramBodies[3];
    const body5 = pentagramBodies[4];

    if (!body1 || !body2 || !body3 || !body4 || !body5) {
      return null;
    }

    return this.getQuintupleAspectEvent({
      body1,
      body2,
      body3,
      body4,
      body5,
      phase,
      quintupleAspect: "pentagram",
      timestamp: eventMinute,
    });
  }

  /**
   * Converts a forming/dissolving pentagram pair into one duration event.
   */
  buildProgressiveQuintupleEvent(
    forming: DetectedCalendarEvent,
    dissolving: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    return this.progressiveCompoundEventService.buildProgressiveCompoundEvent({
      dissolving,
      forming,
    });
  }

  /**
   * Builds adjacency lists for quintile edges restricted to the candidate body subset.
   */
  buildQuintileConnections(
    bodies: Body[],
    edges: AspectBodies[],
  ): Map<Body, Set<Body>> {
    const connections = new Map<Body, Set<Body>>();

    for (const body of bodies) {
      connections.set(body, new Set());
    }

    for (const edge of edges) {
      if (
        edge.aspect === "quintile" &&
        bodies.includes(edge.bodies[0]) &&
        bodies.includes(edge.bodies[1])
      ) {
        connections.get(edge.bodies[0])?.add(edge.bodies[1]);
        connections.get(edge.bodies[1])?.add(edge.bodies[0]);
      }
    }

    return connections;
  }

  /**
   * Formats summary as `aspectSymbol + symbolChain + description`, the description minus its phase word.
   */
  buildQuintupleAspectSummary(args: {
    aspectSymbol: string;
    description: string;
    symbols: string[];
  }): string {
    const { aspectSymbol, description, symbols } = args;
    const symbolChain = symbols.join("");

    return `${aspectSymbol}${symbolChain} ${description.replace(PHASE_WORD_PATTERN, "")}`;
  }

  /**
   * Builds canonical tags used for grouping and downstream progressive pairing.
   */
  buildQuintupleAspectTags(
    bodiesSorted: string[],
    quintupleAspect: QuintupleAspect,
    phase: AspectPhase,
  ): string[] {
    return [
      "Astronomy",
      "Astrology",
      "Compound Aspect",
      "Quintuple Aspect",
      _.startCase(quintupleAspect),
      _.startCase(phase),
      ...bodiesSorted,
    ];
  }

  /**
   * Materializes a finalized quintuple event from precomputed display fields.
   */
  buildQuintupleEventFromParameters(
    eventArguments: BuildQuintupleEventParameters,
  ): DetectedCalendarEvent {
    const {
      aspectSymbol,
      bodiesSorted,
      phase,
      quintupleAspect,
      symbols,
      timestamp,
    } = eventArguments;

    const description = `${bodiesSorted.join(", ")} ${quintupleAspect} ${phase}`;
    const summary = this.buildQuintupleAspectSummary({
      aspectSymbol,
      description,
      symbols,
    });
    const tags = this.buildQuintupleAspectTags(
      bodiesSorted,
      quintupleAspect,
      phase,
    );

    return {
      description,
      end: timestamp,
      start: timestamp,
      summary,
      tags,
    };
  }

  /**
   * Collects quintile bodies.
   */
  collectQuintileBodies(quintiles: AspectBodies[]): Body[] {
    const bodiesSet = new Set<Body>();

    for (const edge of quintiles) {
      bodiesSet.add(edge.bodies[0]);
      bodiesSet.add(edge.bodies[1]);
    }

    return [...bodiesSet];
  }

  /**
   * Composes Pentagram patterns, five bodies joined by five quintile aspects, from stored 2-body aspects.
   */
  composePentagrams(args: ComposePentagramsArguments): DetectedCalendarEvent[] {
    const { currentAspectBodies, minute, previousAspectBodies } = args;
    const unionEdges = [...currentAspectBodies, ...previousAspectBodies];
    const quintiles = this.groupAspectsByType(unionEdges).get("quintile") || [];
    if (quintiles.length < 5) return [];
    const bodies = this.collectQuintileBodies(quintiles);
    if (bodies.length < 5) return [];
    return this.processPentagramCombinations({
      combinations: this.aspectGraphService.keepChangedCombinations({
        combinations: this.mathService.getCombinations(bodies, 5),
        currentAspectBodies,
        previousAspectBodies,
      }),
      currentAspectBodies,
      minute,
      previousAspectBodies,
      unionEdges,
    });
  }

  /**
   * Count unique quintile pairs.
   */
  countUniqueQuintilePairs(
    edges: AspectBodies[],
    orderedBodies: Body[],
  ): number {
    const uniquePairs = new Set(
      edges
        .filter(
          (edge) =>
            edge.aspect === "quintile" &&
            orderedBodies.includes(edge.bodies[0]) &&
            orderedBodies.includes(edge.bodies[1]),
        )
        .map((edge) => {
          const sorted = [edge.bodies[0], edge.bodies[1]].toSorted();
          return `${sorted[0]}-${sorted[1]}`;
        }),
    );

    return uniquePairs.size;
  }

  /**
   * Checks whether 5 bodies form a pentagram: each connects to exactly two others by quintile aspects.
   */
  findPentagramPattern(bodies: Body[], edges: AspectBodies[]): Body[] | null {
    const connections = this.buildQuintileConnections(bodies, edges);

    for (const [, connected] of connections) {
      if (connected.size !== 2) {
        return null;
      }
    }

    const orderedBodies = this.traversePentagramPath(connections, bodies);

    if (!orderedBodies) {
      return null;
    }

    if (this.countUniqueQuintilePairs(edges, orderedBodies) !== 5) {
      return null;
    }

    return orderedBodies;
  }

  /** Creates one quintuple-aspect boundary event for the provided five bodies. */
  getQuintupleAspectEvent(
    eventArguments: GetQuintupleAspectEventArguments,
  ): DetectedCalendarEvent {
    const {
      body1,
      body2,
      body3,
      body4,
      body5,
      phase,
      quintupleAspect,
      timestamp,
    } = eventArguments;

    const bodiesList = this.aspectGraphService.canonicalBodyOrder([
      body1,
      body2,
      body3,
      body4,
      body5,
    ]);
    const bodiesSorted = _.sortBy(
      bodiesList.map((b) => this.ephemerisConstantsService.bodyDisplayName(b)),
    );
    const symbols = bodiesList.map((b) => symbolByBody[b]);
    const aspectSymbol = symbolByQuintupleAspect[quintupleAspect];

    return this.buildQuintupleEventFromParameters({
      aspectSymbol,
      bodies: bodiesList,
      bodiesSorted,
      phase,
      quintupleAspect,
      symbols,
      timestamp,
    });
  }

  /**
   * Groups aspects by type.
   */
  groupAspectsByType<T extends AspectBodies>(edges: T[]): Map<Aspect, T[]> {
    return this.aspectGraphService.groupAspectsByType(edges);
  }

  /**
   * Groups quintuple events by key.
   */
  groupQuintupleEventsByKey(
    events: DetectedCalendarEvent[],
  ): Record<string, DetectedCalendarEvent[]> {
    const quintupleAspectEvents = events.filter((event) =>
      event.tags.includes("Quintuple Aspect"),
    );

    return _.groupBy(quintupleAspectEvents, (event) => {
      const filteredPlanets = event.tags.filter((tag) =>
        quintupleAspectBodies
          .map((b) => this.ephemerisConstantsService.bodyDisplayName(b))
          .includes(tag),
      );
      const planets = _.sortBy(filteredPlanets);
      const aspect = event.tags.find((c) => ["Pentagram"].includes(c));

      return `${planets.join("-")}_${aspect}`;
    });
  }

  /**
   * Processes pentagram combinations.
   */
  processPentagramCombinations(args: {
    combinations: Body[][];
    currentAspectBodies: AspectBodies[];
    minute: Moment;
    previousAspectBodies: AspectBodies[];
    unionEdges: AspectBodies[];
  }): DetectedCalendarEvent[] {
    const {
      combinations,
      currentAspectBodies,
      minute,
      previousAspectBodies,
      unionEdges,
    } = args;
    const events: DetectedCalendarEvent[] = [];
    for (const bodyCombination of combinations) {
      const pentagramBodies = this.findPentagramPattern(
        bodyCombination,
        unionEdges,
      );
      if (!pentagramBodies) continue;
      const phaseTransition =
        this.compoundPhaseService.determineCompoundPhaseFromSnapshots({
          checkPatternExists: (edges) =>
            this.findPentagramPattern(pentagramBodies, edges) !== null,
          currentAspectBodies,
          currentMinute: minute,
          patternBodies: pentagramBodies,
          previousAspectBodies,
        });
      if (!phaseTransition) continue;
      const event = this.buildPentagramEvent(
        pentagramBodies,
        phaseTransition.phase,
        phaseTransition.eventMinute,
      );
      if (event) events.push(event);
    }
    return events;
  }

  /**
   * Traverses pentagram path.
   */
  traversePentagramPath(
    connections: Map<Body, Set<Body>>,
    bodies: Body[],
  ): Body[] | null {
    const start = bodies[0];
    if (!start) return null;
    const visited = new Set<Body>([start]);
    let currentBody = start;
    const orderedBodies: Body[] = [start];
    for (let index = 0; index < 4; index++) {
      const next = [...(connections.get(currentBody) || [])].find(
        (n) => !visited.has(n),
      );
      if (!next) return null;
      visited.add(next);
      orderedBodies.push(next);
      currentBody = next;
    }
    return connections.get(currentBody)?.has(start) ? orderedBodies : null;
  }
}
