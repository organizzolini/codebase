import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { ProgressiveUtilitiesService } from "../../../../../progressive-utilities/progressive-utilities.service";
import {
  COMPOSITE_ASPECT_DETECTORS_TOKEN,
  COMPOUND_ASPECT_BODIES,
  PHASE_WORD_PATTERN,
} from "../../aspects.constants";
import { AspectEventFormattingService } from "../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type {
  AspectBodies,
  CompositeAspectDetector,
  CompositeAspectDetectorArguments,
} from "../../aspects.types";

/**
 * Runs the compound pattern and stellium detectors, and pairs the boundaries
 * they find into spans.
 */
@Injectable()
export class CompositeAspectsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(COMPOSITE_ASPECT_DETECTORS_TOKEN)
    private readonly compositeAspectDetectors: CompositeAspectDetector[],
    private readonly aspectEventFormattingService: AspectEventFormattingService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
  ) {}

  // 🔐 Private Fields

  private readonly compoundBodies: ReadonlySet<Body> = new Set(
    COMPOUND_ASPECT_BODIES,
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Keys a compound event by minute and sorted tags, ignoring the body order
   * its title used.
   */
  private compoundEventKey(event: DetectedCalendarEvent): string {
    return [event.start.valueOf(), ...event.tags.toSorted()].join("\u001F");
  }

  /** Whether two snapshots hold the very same aspects. */
  private isUnchanged(
    currentAspectBodies: AspectBodies[],
    previousAspectBodies: AspectBodies[],
  ): boolean {
    const previous = new Set(previousAspectBodies);
    return (
      currentAspectBodies.length === previous.size &&
      currentAspectBodies.every((aspect) => previous.has(aspect))
    );
  }

  /** The aspects between compound bodies only. */
  private keepCompoundAspects(aspectBodies: AspectBodies[]): AspectBodies[] {
    return aspectBodies.filter(({ bodies }) =>
      bodies.every((body) => this.compoundBodies.has(body)),
    );
  }

  // 🌎 Public Methods

  /**
   * Runs composite-aspect detectors against current and previous aspect-body
   * snapshots, kept to the compound bodies. A compound only forms or dissolves
   * with one of its aspects, so unchanged snapshots skip the detectors.
   */
  detect(args: CompositeAspectDetectorArguments): DetectedCalendarEvent[] {
    const currentAspectBodies = this.keepCompoundAspects(
      args.currentAspectBodies,
    );
    const previousAspectBodies = this.keepCompoundAspects(
      args.previousAspectBodies,
    );
    if (this.isUnchanged(currentAspectBodies, previousAspectBodies)) {
      return [];
    }
    const detectorArguments = {
      ...args,
      currentAspectBodies,
      previousAspectBodies,
    };
    const eventsByKey = new Map<string, DetectedCalendarEvent>();
    for (const compositeAspectDetector of this.compositeAspectDetectors) {
      for (const event of compositeAspectDetector.detect(detectorArguments)) {
        const key = this.compoundEventKey(event);
        if (!eventsByKey.has(key)) {
          eventsByKey.set(key, event);
        }
      }
    }
    return [...eventsByKey.values()];
  }

  /** Pairs each compound's forming and dissolving into a span. */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    const boundariesByTitle = _.groupBy(
      events.filter(({ tags }) => tags.includes("Compound Aspect")),
      ({ description }) => description.replace(PHASE_WORD_PATTERN, ""),
    );

    return Object.entries(boundariesByTitle).flatMap(([title, boundaries]) =>
      this.progressiveUtilitiesService
        .pairCompoundBoundaries(boundaries, title)
        .map(([forming, dissolving]) =>
          this.aspectEventFormattingService.buildProgressiveCompoundEvent({
            dissolving,
            forming,
          }),
        ),
    );
  }
}
