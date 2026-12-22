import { Injectable } from "@nestjs/common";

import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { CompoundPhaseService } from "../../../aspects-utilities/modules/compound-phase/compound-phase.service";

import { SextupleAspectsComposerService } from "./sextuple-aspects-composer.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";
import type { ComposeHexagramsArguments } from "./sextuple-aspects.types";
import type { Moment } from "moment-timezone";

/**
 * Detects and pairs 6-body trine/sextile structures (hexagrams) from aspect snapshots.
 */
@Injectable()
export class SextupleAspectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly sextupleAspectsComposerService: SextupleAspectsComposerService,
    private readonly mathService: MathService,
    private readonly compoundPhaseService: CompoundPhaseService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
    private readonly aspectGraphService: AspectGraphService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds sextuple-aspect hexagram events from trine and sextile edge snapshots. */
  private composeHexagrams(
    args: ComposeHexagramsArguments,
  ): DetectedCalendarEvent[] {
    const { currentAspectBodies, minute, previousAspectBodies } = args;
    const unionEdges = [...currentAspectBodies, ...previousAspectBodies];
    const aspectsByType =
      this.sextupleAspectsComposerService.groupAspectsByType(unionEdges);
    const trines = aspectsByType.get("trine") || [];
    const sextiles = aspectsByType.get("sextile") || [];
    if (trines.length < 6 || sextiles.length < 6) return [];
    const bodies = this.pruneHexagramCandidates(
      this.sextupleAspectsComposerService.collectTrineBodies(trines),
      trines,
      sextiles,
    );
    if (bodies.length < 6) return [];
    return this.processHexagramCombinations({
      combinations: this.aspectGraphService.keepChangedCombinations({
        combinations: this.mathService.getCombinations(bodies, 6),
        currentAspectBodies,
        previousAspectBodies,
      }),
      currentAspectBodies,
      minute,
      previousAspectBodies,
      unionEdges,
    });
  }

  /** Evaluates candidate six-body sets and emits events for valid hexagram configurations. */
  private processHexagramCombinations(args: {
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
      const hexagramBodies =
        this.sextupleAspectsComposerService.findHexagramPattern(
          bodyCombination,
          unionEdges,
        );
      if (!hexagramBodies) continue;
      const phaseTransition =
        this.compoundPhaseService.determineCompoundPhaseFromSnapshots({
          checkPatternExists: (edges) =>
            this.sextupleAspectsComposerService.findHexagramPattern(
              hexagramBodies,
              edges,
            ) !== null,
          currentAspectBodies,
          currentMinute: minute,
          patternBodies: hexagramBodies,
          previousAspectBodies,
        });
      if (!phaseTransition) continue;
      const event = this.sextupleAspectsComposerService.buildHexagramEvent(
        hexagramBodies,
        phaseTransition.phase,
        phaseTransition.eventMinute,
      );
      if (event) events.push(event);
    }
    return events;
  }

  // 🌎 Public Methods

  /**
   * Detects Hexagram (Star of David) patterns, six bodies in trine and sextile relationships, from stored 2-body aspects.
   */
  detect(args: {
    currentAspectBodies: AspectBodies[];
    minute: Moment;
    previousAspectBodies: AspectBodies[];
  }): DetectedCalendarEvent[] {
    const { currentAspectBodies, minute, previousAspectBodies } = args;
    return this.composeHexagrams({
      currentAspectBodies,
      minute,
      previousAspectBodies,
    });
  }

  /**
   * Converts instantaneous sextuple events into progressive events spanning the active period, pairing forming and dissolving events.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    const progressiveEvents: DetectedCalendarEvent[] = [];
    const groupedEvents =
      this.sextupleAspectsComposerService.groupSextupleEventsByKey(events);

    for (const [groupKey, group] of Object.entries(groupedEvents)) {
      const pairs = this.progressiveUtilitiesService.pairCompoundBoundaries(
        group,
        `Sextuple Aspect ${groupKey}`,
      );
      for (const [forming, dissolving] of pairs) {
        progressiveEvents.push(
          this.sextupleAspectsComposerService.buildProgressiveSextupleEvent(
            forming,
            dissolving,
          ),
        );
      }
    }

    return progressiveEvents;
  }

  /**
   * Drops bodies with fewer than two trines or two sextiles among the candidates, repeating until stable; never rules out a hexagram.
   */
  pruneHexagramCandidates(
    bodies: Body[],
    trines: AspectBodies[],
    sextiles: AspectBodies[],
  ): Body[] {
    let candidates = new Set(bodies);
    let pruned = true;
    while (pruned) {
      const counts = new Map<Body, { sextiles: Set<Body>; trines: Set<Body> }>(
        [...candidates].map((body) => [
          body,
          { sextiles: new Set<Body>(), trines: new Set<Body>() },
        ]),
      );
      for (const [edges, key] of [
        [trines, "trines"],
        [sextiles, "sextiles"],
      ] as const) {
        for (const { bodies: pair } of edges) {
          counts.get(pair[0])?.[key].add(pair[1]);
          counts.get(pair[1])?.[key].add(pair[0]);
        }
      }
      const kept = new Set(
        [...candidates].filter((body) => {
          const count = counts.get(body);
          return (
            count !== undefined &&
            count.trines.size >= 2 &&
            count.sextiles.size >= 2
          );
        }),
      );
      pruned = kept.size < candidates.size;
      candidates = kept;
    }
    return [...candidates];
  }
}
