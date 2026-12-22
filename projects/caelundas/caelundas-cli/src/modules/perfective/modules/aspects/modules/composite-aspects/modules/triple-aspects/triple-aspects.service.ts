import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { CompoundShapesService } from "../compound-shapes/compound-shapes.service";

import { TripleAspectsComposerService } from "./modules/triple-aspects-composer/triple-aspects-composer.service";
import { TripleAspectsDetectorService } from "./modules/triple-aspects-detector/triple-aspects-detector.service";
import { TRIPLE_SHAPES } from "./triple-aspects.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { Aspect, AspectBodies } from "../../../../aspects.types";
import type { Moment } from "moment-timezone";

/**
 * Orchestrates triple-aspect detection and progressive pairing across detector/composer services.
 */
@Injectable()
export class TripleAspectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly compoundShapesService: CompoundShapesService,
    private readonly tripleAspectsComposerService: TripleAspectsComposerService,
    private readonly tripleAspectsDetectorService: TripleAspectsDetectorService,
  ) {}
  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Backward-compatible static utility retained for existing unit tests.
   */
  static findBodiesWithAspectTo(
    body: Body,
    aspectType: Aspect,
    edges: AspectBodies[],
  ): Body[] {
    return edges
      .filter(
        (edge) =>
          edge.aspect === aspectType &&
          (edge.bodies[0] === body || edge.bodies[1] === body),
      )
      .map((edge) =>
        edge.bodies[0] === body ? edge.bodies[1] : edge.bodies[0],
      );
  }

  /**
   * Backward-compatible static utility retained for existing unit tests.
   */
  static haveAspect(args: {
    aspectType: Aspect;
    body1: Body;
    body2: Body;
    edges: AspectBodies[];
  }): boolean {
    const { aspectType, body1, body2, edges } = args;
    return edges.some(
      (edge) =>
        edge.aspect === aspectType &&
        ((edge.bodies[0] === body1 && edge.bodies[1] === body2) ||
          (edge.bodies[0] === body2 && edge.bodies[1] === body1)),
    );
  }

  /**
   * Detects all triple-aspect boundary events for the minute across supported patterns.
   */
  detect(args: {
    currentAspectBodies: AspectBodies[];
    minute: Moment;
    previousAspectBodies: AspectBodies[];
  }): DetectedCalendarEvent[] {
    const { currentAspectBodies, minute, previousAspectBodies } = args;

    return [
      ...this.tripleAspectsDetectorService.composeTSquares({
        currentAspectBodies,
        minute,
        previousAspectBodies,
      }),
      ...this.tripleAspectsDetectorService.composeYods({
        currentAspectBodies,
        minute,
        previousAspectBodies,
      }),
      ...this.tripleAspectsDetectorService.composeGrandTrines({
        currentAspectBodies,
        minute,
        previousAspectBodies,
      }),
      ...this.compoundShapesService
        .detect({
          currentAspectBodies,
          minute,
          previousAspectBodies,
          shapes: TRIPLE_SHAPES,
        })
        .flatMap((boundary) =>
          this.tripleAspectsComposerService.buildShapeEvents(boundary),
        ),
    ];
  }

  /**
   * Builds duration events by pairing forming/dissolving events per triple-aspect group key.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    const tripleAspectEvents = events.filter((event) =>
      event.tags.includes("Triple Aspect"),
    );
    const groupedEvents = _.groupBy(tripleAspectEvents, (event) =>
      this.tripleAspectsComposerService.getProgressiveGroupKey(event),
    );

    const progressiveEvents: DetectedCalendarEvent[] = [];
    for (const [key, groupEvents] of Object.entries(groupedEvents)) {
      if (!key) {
        continue;
      }
      progressiveEvents.push(
        ...this.tripleAspectsComposerService.pairProgressiveGroup(groupEvents),
      );
    }

    return progressiveEvents;
  }
}
