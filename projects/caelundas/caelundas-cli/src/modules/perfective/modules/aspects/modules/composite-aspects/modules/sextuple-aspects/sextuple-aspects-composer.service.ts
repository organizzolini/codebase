import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  PHASE_WORD_PATTERN,
  aspectBodies as sextupleAspectBodies,
} from "../../../../aspects.constants";
import { symbolBySextupleAspect } from "../../../../symbol-aspects.constants";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { ProgressiveCompoundEventService } from "../../../aspects-utilities/modules/progressive-compound-event/progressive-compound-event.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type {
  Aspect,
  AspectBodies,
  AspectPhase,
  SextupleAspect,
} from "../../../../aspects.types";
import type {
  BuildSextupleEventParameters,
  GetSextupleAspectEventArguments,
} from "./sextuple-aspects.types";
import type { Moment } from "moment-timezone";

/**
 * Event building and geometry helpers for {@link SextupleAspectsService}.
 */
@Injectable()
export class SextupleAspectsComposerService {
  // 🏗 Dependency Injection

  constructor(
    private readonly progressiveCompoundEventService: ProgressiveCompoundEventService,
    private readonly aspectGraphService: AspectGraphService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Adds connection.
   */
  addConnection(
    map: Map<Body, Set<Body>>,
    firstBody: Body,
    secondBody: Body,
  ): void {
    const connectedBodies = map.get(firstBody);
    if (connectedBodies) connectedBodies.add(secondBody);
  }

  /**
   * Builds separate trine and sextile adjacency maps for candidate hexagram validation.
   */
  buildAspectConnectionMaps(
    bodies: Body[],
    edges: AspectBodies[],
  ): {
    sextileConnections: Map<Body, Set<Body>>;
    trineConnections: Map<Body, Set<Body>>;
  } {
    const trineConnections = new Map<Body, Set<Body>>(
      bodies.map((b) => [b, new Set()]),
    );
    const sextileConnections = new Map<Body, Set<Body>>(
      bodies.map((b) => [b, new Set()]),
    );
    for (const edge of edges) {
      const firstBody = edge.bodies[0];
      const secondBody = edge.bodies[1];
      if (!bodies.includes(firstBody) || !bodies.includes(secondBody)) continue;
      if (edge.aspect === "trine") {
        this.addConnection(trineConnections, firstBody, secondBody);
        this.addConnection(trineConnections, secondBody, firstBody);
      } else if (edge.aspect === "sextile") {
        this.addConnection(sextileConnections, firstBody, secondBody);
        this.addConnection(sextileConnections, secondBody, firstBody);
      }
    }
    return { sextileConnections, trineConnections };
  }

  /**
   * Emits a hexagram boundary event when exactly six ordered bodies are available.
   */
  buildHexagramEvent(
    hexagramBodies: Body[],
    phase: AspectPhase,
    eventMinute: Moment,
  ): DetectedCalendarEvent | null {
    const body1 = hexagramBodies[0];
    const body2 = hexagramBodies[1];
    const body3 = hexagramBodies[2];
    const body4 = hexagramBodies[3];
    const body5 = hexagramBodies[4];
    const body6 = hexagramBodies[5];

    if (!body1 || !body2 || !body3 || !body4 || !body5 || !body6) {
      return null;
    }

    return this.getSextupleAspectEvent({
      body1,
      body2,
      body3,
      body4,
      body5,
      body6,
      phase,
      sextupleAspect: "hexagram",
      timestamp: eventMinute,
    });
  }

  /**
   * Converts a forming/dissolving sextuple pair into one duration event.
   */
  buildProgressiveSextupleEvent(
    forming: DetectedCalendarEvent,
    dissolving: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    return this.progressiveCompoundEventService.buildProgressiveCompoundEvent({
      dissolving,
      forming,
    });
  }

  /**
   * Formats summary as `aspectSymbol + symbolChain + description`, the description minus its phase word.
   */
  buildSextupleAspectSummary(args: {
    aspectSymbol: string;
    description: string;
    symbols: string[];
  }): string {
    const { aspectSymbol, description, symbols } = args;
    const symbolChain = symbols.join("");

    return `${aspectSymbol}${symbolChain} ${description.replace(PHASE_WORD_PATTERN, "")}`;
  }

  /**
   * Builds canonical tags used for grouping and progressive pairing.
   */
  buildSextupleAspectTags(
    bodiesSorted: string[],
    sextupleAspect: SextupleAspect,
    phase: AspectPhase,
  ): string[] {
    return [
      "Astronomy",
      "Astrology",
      "Compound Aspect",
      "Sextuple Aspect",
      _.startCase(sextupleAspect),
      _.startCase(phase),
      ...bodiesSorted,
    ];
  }

  /**
   * Materializes a finalized sextuple event from precomputed display fields.
   */
  buildSextupleEventFromParameters(
    eventArguments: BuildSextupleEventParameters,
  ): DetectedCalendarEvent {
    const {
      aspectSymbol,
      bodiesSorted,
      phase,
      sextupleAspect,
      symbols,
      timestamp,
    } = eventArguments;

    const description = `${bodiesSorted.join(", ")} ${sextupleAspect} ${phase}`;
    const summary = this.buildSextupleAspectSummary({
      aspectSymbol,
      description,
      symbols,
    });
    const tags = this.buildSextupleAspectTags(
      bodiesSorted,
      sextupleAspect,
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
   * Checks hexagon sextiles.
   */
  checkHexagonSextiles(
    arrangement: Body[],
    sextileConnections: Map<Body, Set<Body>>,
  ): boolean {
    if (arrangement.length !== 6) return false;
    for (let index = 0; index < 6; index++) {
      const current = arrangement[index];
      const next = arrangement[(index + 1) % 6];
      if (!current || !next) return false;
      const sextileNeighbors = sextileConnections.get(current);
      if (!sextileNeighbors?.has(next)) return false;
    }
    return true;
  }

  /**
   * Collects trine bodies.
   */
  collectTrineBodies(trines: AspectBodies[]): Body[] {
    const bodiesSet = new Set<Body>();

    for (const edge of trines) {
      bodiesSet.add(edge.bodies[0]);
      bodiesSet.add(edge.bodies[1]);
    }

    return [...bodiesSet];
  }

  /**
   * Finds grand trine pairs.
   */
  findGrandTrinePairs(
    bodies: Body[],
    trineConnections: Map<Body, Set<Body>>,
  ): Body[][] | null {
    const trineGroups: Body[][] = [];
    const visited = new Set<Body>();
    for (const body of bodies) {
      if (visited.has(body)) continue;
      const trineNeighbors = this.getGrandTrineNeighbors(
        body,
        trineConnections,
      );
      if (trineNeighbors) {
        const n0 = trineNeighbors[0];
        const n1 = trineNeighbors[1];
        if (n0 && n1) {
          trineGroups.push([body, n0, n1]);
          [body, n0, n1].forEach((b) => visited.add(b));
        }
      }
    }
    return trineGroups.length === 2 ? trineGroups : null;
  }

  /**
   * Checks whether 6 bodies form a hexagram: two interlocking Grand Trines plus sextiles.
   */
  findHexagramPattern(bodies: Body[], edges: AspectBodies[]): Body[] | null {
    const { sextileConnections, trineConnections } =
      this.buildAspectConnectionMaps(bodies, edges);

    const trineGroups = this.findGrandTrinePairs(bodies, trineConnections);

    if (!trineGroups) {
      return null;
    }

    const trine1 = trineGroups[0];
    const trine2 = trineGroups[1];

    if (!trine1 || !trine2) {
      return null;
    }

    return this.findValidHexagonArrangement(trine1, trine2, sextileConnections);
  }

  /**
   * Finds valid hexagon arrangement.
   */
  findValidHexagonArrangement(
    trine1: Body[],
    trine2: Body[],
    sextileConnections: Map<Body, Set<Body>>,
  ): Body[] | null {
    for (let index = 0; index < 3; index++) {
      for (let index_ = 0; index_ < 3; index_++) {
        const result = this.tryHexagonArrangement({
          index,
          index_,
          sextileConnections,
          trine1,
          trine2,
        });

        if (result) {
          return result;
        }
      }
    }

    return null;
  }

  /**
   * Returns the two trine neighbors only when they also trine each other.
   */
  getGrandTrineNeighbors(
    body: Body,
    trineConnections: Map<Body, Set<Body>>,
  ): Body[] | null {
    const tNeighbors = trineConnections.get(body);
    if (tNeighbors?.size !== 2) return null;
    const neighbors = [...tNeighbors];
    const n0 = neighbors[0];
    const n1 = neighbors[1];
    return n0 && n1 && this.isValidGrandTrine(trineConnections, n0, n1)
      ? [n0, n1]
      : null;
  }

  /**
   * Creates one sextuple-aspect boundary event for the provided six bodies.
   */
  getSextupleAspectEvent(
    eventArguments: GetSextupleAspectEventArguments,
  ): DetectedCalendarEvent {
    const {
      body1,
      body2,
      body3,
      body4,
      body5,
      body6,
      phase,
      sextupleAspect,
      timestamp,
    } = eventArguments;

    const bodiesList = this.aspectGraphService.canonicalBodyOrder([
      body1,
      body2,
      body3,
      body4,
      body5,
      body6,
    ]);
    const bodiesSorted = _.sortBy(
      bodiesList.map((b) => this.ephemerisConstantsService.bodyDisplayName(b)),
    );
    const symbols = bodiesList.map((b) => symbolByBody[b]);
    const aspectSymbol = symbolBySextupleAspect[sextupleAspect];

    return this.buildSextupleEventFromParameters({
      aspectSymbol,
      bodies: bodiesList,
      bodiesSorted,
      phase,
      sextupleAspect,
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
   * Groups sextuple events by key.
   */
  groupSextupleEventsByKey(
    events: DetectedCalendarEvent[],
  ): Record<string, DetectedCalendarEvent[]> {
    const sextupleAspectEvents = events.filter((event) =>
      event.tags.includes("Sextuple Aspect"),
    );

    return _.groupBy(sextupleAspectEvents, (event) => {
      const filteredPlanets = event.tags.filter((tag) =>
        sextupleAspectBodies
          .map((b) => this.ephemerisConstantsService.bodyDisplayName(b))
          .includes(tag),
      );
      const planets = _.sortBy(filteredPlanets);
      const aspect = event.tags.find((c) =>
        ["Grand Sextile", "Hexagram"].includes(c),
      );

      return `${planets.join("-")}_${aspect}`;
    });
  }

  /**
   * Returns `true` when both bodies are defined and linked by a trine edge.
   */
  isValidGrandTrine(
    trineConnections: Map<Body, Set<Body>>,
    firstBody: Body | undefined,
    secondBody: Body | undefined,
  ): boolean {
    return !!(
      firstBody &&
      secondBody &&
      trineConnections.get(firstBody)?.has(secondBody)
    );
  }

  /**
   * Tries to arrangement for pair.
   */
  tryArrangementForPair(args: {
    index: number;
    index_: number;
    index__: number;
    l: number;
    sextileConnections: Map<Body, Set<Body>>;
    trine1: Body[];
    trine2: Body[];
  }): Body[] | null {
    const { index, index_, index__, l, sextileConnections, trine1, trine2 } =
      args;
    const m = [0, 1, 2].find((x) => x !== index && x !== index__);
    const n = [0, 1, 2].find((x) => x !== index_ && x !== l);
    if (m === undefined || n === undefined) return null;
    const bodies = [
      trine1[index],
      trine2[index_],
      trine1[index__],
      trine2[l],
      trine1[m],
      trine2[n],
    ];
    const arrangement = bodies.filter(
      (body): body is Body => body !== undefined,
    );
    if (arrangement.length !== bodies.length) return null;
    return this.checkHexagonSextiles(arrangement, sextileConnections)
      ? arrangement
      : null;
  }

  /**
   * Tries to hexagon arrangement.
   */
  tryHexagonArrangement(args: {
    index: number;
    index_: number;
    sextileConnections: Map<Body, Set<Body>>;
    trine1: Body[];
    trine2: Body[];
  }): Body[] | null {
    const { index, index_, sextileConnections, trine1, trine2 } = args;
    for (const index__ of [0, 1, 2]) {
      if (index__ === index) continue;
      for (const l of [0, 1, 2]) {
        if (l === index_) continue;
        const result = this.tryArrangementForPair({
          index,
          index_,
          index__,
          l,
          sextileConnections,
          trine1,
          trine2,
        });
        if (result !== null) return result;
      }
    }
    return null;
  }
}
