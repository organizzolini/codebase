import { Injectable } from "@nestjs/common";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import {
  aspectBodies as specialtyAspectBodies,
  specialtyAspects,
} from "../../../../aspects.constants";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { ProgressiveAspectService } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { SpecialtyAspect } from "../../../../aspects.types";

/**
 * Builds progressive specialty-aspect duration events by pairing forming and dissolving boundaries.
 */
@Injectable()
export class SpecialtyAspectsProgressiveService {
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
   * Builds progressive specialty-aspect events from detected minute-level events.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    return this.progressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(
      {
        aspectTag: "Specialty Aspect",
        events,
        getAspectGroupKey: (event) => this.specialtyAspectGroupKey(event),
        getProgressiveEvent: (beginning, ending) =>
          this.getSpecialtyAspectProgressiveEvent(beginning, ending),
        pairProgressiveEvents: (beginnings, endings, label) =>
          this.progressiveUtilitiesService.pairProgressiveEvents(
            beginnings,
            endings,
            label,
          ),
        tagLabel: "specialty aspect",
      },
    );
  }

  /**
   * Backward-compatible wrapper retained for existing unit tests.
   */
  extractTypedAspectValues(args: {
    aspectCapitalized: string;
    body1Capitalized: string;
    body2Capitalized: string;
    tags: string[];
  }): { aspect: SpecialtyAspect; body1: Body; body2: Body } {
    const typedParts =
      this.progressiveAspectService.extractTypedAspectPartsOrThrow({
        aspects: specialtyAspects,
        bodies: specialtyAspectBodies,
        errorMessage: "Could not extract typed values from tags",
        isAspect: (value): value is SpecialtyAspect =>
          this.aspectsUtilitiesService.isSpecialtyAspectName(value),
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
   * Creates one specialty-aspect duration event from a forming/dissolving pair.
   */
  getSpecialtyAspectProgressiveEvent(
    beginning: DetectedCalendarEvent,
    ending: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    return this.progressiveAspectService.createSimpleAspectProgressiveEvent({
      aspects: specialtyAspects,
      aspectTag: "Specialty Aspect",
      beginning,
      bodies: specialtyAspectBodies,
      ending,
      isAspect: (value): value is SpecialtyAspect =>
        this.aspectsUtilitiesService.isSpecialtyAspectName(value),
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
        aspectTag: "Specialty Aspect",
        events: aspectGroupEvents,
        fixedAspectGroupKey: aspectGroupKey,
        getAspectGroupKey: () => "",
        getProgressiveEvent: (beginning, ending) =>
          this.getSpecialtyAspectProgressiveEvent(beginning, ending),
        pairProgressiveEvents: (beginnings, endings, label) =>
          this.progressiveUtilitiesService.pairProgressiveEvents(
            beginnings,
            endings,
            label,
          ),
        tagLabel: "specialty aspect",
      },
    );
  }

  /**
   * Builds a stable grouping key from sorted bodies plus specialty-aspect label.
   */
  specialtyAspectGroupKey(event: DetectedCalendarEvent): string {
    return this.progressiveAspectService.buildAspectGroupKeyFromTags({
      aspects: specialtyAspects,
      bodies: specialtyAspectBodies,
      tags: event.tags,
    });
  }
}
