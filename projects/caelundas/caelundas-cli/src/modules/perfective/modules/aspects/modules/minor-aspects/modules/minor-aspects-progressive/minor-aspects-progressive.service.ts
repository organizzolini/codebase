import { Injectable } from "@nestjs/common";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import {
  aspectBodies as minorAspectBodies,
  minorAspects,
} from "../../../../aspects.constants";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { ProgressiveAspectService } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { MinorAspect } from "../../../../aspects.types";

/**
 * Builds progressive minor-aspect duration events by pairing forming and dissolving boundaries.
 */
@Injectable()
export class MinorAspectsProgressiveService {
  // 🏗 Dependency Injection

  constructor(
    private readonly progressiveAspectService: ProgressiveAspectService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly aspectsUtilitiesService: AspectsUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Builds a stable grouping key from sorted bodies plus aspect name for pairing.
   */
  buildGroupKey(event: DetectedCalendarEvent): string {
    return this.progressiveAspectService.buildAspectGroupKeyFromTags({
      aspects: minorAspects,
      bodies: minorAspectBodies,
      tags: event.tags,
    });
  }

  /**
   * Backward-compatible wrapper retained for existing unit tests.
   */
  castAspectComponentsToTypes(args: {
    aspectCapitalized: string;
    body1Capitalized: string;
    body2Capitalized: string;
    tags: string[];
  }): { aspect: MinorAspect; body1: Body; body2: Body } {
    const typedParts =
      this.progressiveAspectService.extractTypedAspectPartsOrThrow({
        aspects: minorAspects,
        bodies: minorAspectBodies,
        errorMessage: "Could not extract typed values from tags",
        isAspect: (value): value is MinorAspect =>
          this.aspectsUtilitiesService.isMinorAspectName(value),
        isBody: (value): value is Body =>
          this.ephemerisConstantsService.isBody(value),
        tags: args.tags,
      });

    return {
      aspect: typedParts.aspect,
      body1: typedParts.body1,
      body2: typedParts.body2,
    };
  }

  /**
   * Builds progressive minor-aspect events from detected minute-level events.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    return this.progressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(
      {
        aspectTag: "Minor Aspect",
        events,
        getAspectGroupKey: (event) => this.buildGroupKey(event),
        getProgressiveEvent: (beginning, ending) =>
          this.getMinorAspectProgressiveEvent(beginning, ending),
        pairProgressiveEvents: (beginnings, endings, label) =>
          this.progressiveUtilitiesService.pairProgressiveEvents(
            beginnings,
            endings,
            label,
          ),
        tagLabel: "minor aspect",
      },
    );
  }

  /**
   * Creates one minor-aspect duration event from a matched forming/dissolving pair.
   */
  getMinorAspectProgressiveEvent(
    beginning: DetectedCalendarEvent,
    ending: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    return this.progressiveAspectService.createSimpleAspectProgressiveEvent({
      aspects: minorAspects,
      aspectTag: "Minor Aspect",
      beginning,
      bodies: minorAspectBodies,
      ending,
      isAspect: (value): value is MinorAspect =>
        this.aspectsUtilitiesService.isMinorAspectName(value),
      isBody: (value): value is Body =>
        this.ephemerisConstantsService.isBody(value),
    });
  }

  /**
   * Pairs forming and dissolving events for one grouped body-pair/aspect key.
   */
  processAspectGroup(
    aspectGroupKey: string,
    aspectGroupEvents: DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    return this.progressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(
      {
        aspectTag: "Minor Aspect",
        events: aspectGroupEvents,
        fixedAspectGroupKey: aspectGroupKey,
        getAspectGroupKey: () => "",
        getProgressiveEvent: (beginning, ending) =>
          this.getMinorAspectProgressiveEvent(beginning, ending),
        pairProgressiveEvents: (beginnings, endings, label) =>
          this.progressiveUtilitiesService.pairProgressiveEvents(
            beginnings,
            endings,
            label,
          ),
        tagLabel: "minor aspect",
      },
    );
  }
}
