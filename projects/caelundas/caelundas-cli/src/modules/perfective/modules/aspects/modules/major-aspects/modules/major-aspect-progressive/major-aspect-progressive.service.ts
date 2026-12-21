import { Injectable } from "@nestjs/common";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import {
  aspectBodies as majorAspectBodies,
  majorAspects,
} from "../../../../aspects.constants";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { ProgressiveAspectService } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { MajorAspect } from "../../../../aspects.types";

/**
 * Builds progressive major-aspect duration events by pairing forming and dissolving boundaries.
 */
@Injectable()
export class MajorAspectProgressiveService {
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

  /**
   * Builds a stable grouping key from sorted bodies plus major-aspect label.
   */
  private getAspectGroupKey(event: DetectedCalendarEvent): string {
    return this.progressiveAspectService.buildAspectGroupKeyFromTags({
      aspects: majorAspects,
      bodies: majorAspectBodies,
      tags: event.tags,
    });
  }

  /**
   * Builds one progressive duration event from a forming/dissolving pair.
   */
  private getMajorAspectProgressiveEvent(
    beginning: DetectedCalendarEvent,
    ending: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    return this.progressiveAspectService.createSimpleAspectProgressiveEvent({
      aspects: majorAspects,
      aspectTag: "Major Aspect",
      beginning,
      bodies: majorAspectBodies,
      ending,
      isAspect: (value): value is MajorAspect =>
        this.aspectsUtilitiesService.isMajorAspectName(value),
      isBody: (value): value is Body =>
        this.ephemerisConstantsService.isBody(value),
    });
  }

  // 🌎 Public Methods

  /**
   * Backward-compatible wrapper retained for existing unit tests.
   */
  castAspectPartsToTypes(args: {
    aspectCapitalized: string;
    body1Capitalized: string;
    body2Capitalized: string;
    tags: string[];
  }): { aspect: MajorAspect; body1: Body; body2: Body } {
    const typedParts =
      this.progressiveAspectService.extractTypedAspectPartsOrThrow({
        aspects: majorAspects,
        bodies: majorAspectBodies,
        errorMessage: "Could not extract typed values from tags",
        isAspect: (value): value is MajorAspect =>
          this.aspectsUtilitiesService.isMajorAspectName(value),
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
   * Builds progressive major-aspect events from detected minute-level events.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    return this.progressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(
      {
        aspectTag: "Major Aspect",
        events,
        getAspectGroupKey: (event) => this.getAspectGroupKey(event),
        getProgressiveEvent: (beginning, ending) =>
          this.getMajorAspectProgressiveEvent(beginning, ending),
        pairProgressiveEvents: (beginnings, endings, label) =>
          this.progressiveUtilitiesService.pairProgressiveEvents(
            beginnings,
            endings,
            label,
          ),
        tagLabel: "major aspect",
      },
    );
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
        aspectTag: "Major Aspect",
        events: aspectGroupEvents,
        fixedAspectGroupKey: aspectGroupKey,
        getAspectGroupKey: () => "",
        getProgressiveEvent: (beginning, ending) =>
          this.getMajorAspectProgressiveEvent(beginning, ending),
        pairProgressiveEvents: (beginnings, endings, label) =>
          this.progressiveUtilitiesService.pairProgressiveEvents(
            beginnings,
            endings,
            label,
          ),
        tagLabel: "major aspect",
      },
    );
  }
}
