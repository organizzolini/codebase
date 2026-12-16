import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { specialtyAspects } from "../../../../../../caelundas.constants";
import { symbolBySpecialtyAspect } from "../../../../../../symbol-caelundas.constants";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { AspectEventFormattingService } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { CoordinateEphemeris } from "../../../../../../../ephemeris/ephemeris.types";
import type {
  AspectPhase,
  Body,
  SpecialtyAspect,
} from "../../../../../../caelundas.types";
import type { Moment } from "moment-timezone";

/**
 * Builds specialty-aspect events and extracts longitude windows for detection.
 */
@Injectable()
export class SpecialtyAspectsEventService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly aspectsUtilitiesService: AspectsUtilitiesService,
    private readonly aspectEventFormattingService: AspectEventFormattingService,
    private readonly ephemerisService: EphemerisService,
  ) {
    this.logger.setContext(SpecialtyAspectsEventService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Creates a calendar event for a specific specialty aspect occurrence.
   */
  assembleSpecialtyAspectEvent(args: {
    body1: Body;
    body2: Body;
    phase: AspectPhase;
    specialtyAspect: SpecialtyAspect;
    timestamp: Moment;
  }): DetectedCalendarEvent {
    const { body1, body2, phase, specialtyAspect, timestamp } = args;
    return this.aspectEventFormattingService.assembleSimpleAspectEvent({
      aspectName: specialtyAspect,
      aspectSymbol: symbolBySpecialtyAspect[specialtyAspect],
      aspectTag: "Specialty Aspect",
      body1,
      body2,
      log: (message, data) => {
        this.logger.info(message, undefined, data);
      },
      phase,
      timestamp,
    });
  }

  /**
   * Returns previous/current/next longitudes for one body at minute resolution.
   */
  getBodyLongitudesWindow(args: {
    ephemeris: CoordinateEphemeris;
    minute: Moment;
    nextMinute: Moment;
    previousMinute: Moment;
  }): { current: number; next: number; previous: number } {
    const { ephemeris, minute, nextMinute, previousMinute } = args;
    return this.ephemerisService.getLongitudesWindow({
      ephemeris,
      minute,
      next: nextMinute,
      previous: previousMinute,
    });
  }

  /**
   * Returns the first specialty aspect between two bodies, or `null` if none is within orb.
   */
  getSpecialtyAspect(args: {
    longitudeBody1: number;
    longitudeBody2: number;
  }): null | SpecialtyAspect {
    const { longitudeBody1, longitudeBody2 } = args;

    return this.aspectEventFormattingService.findFirstMatchingAspect({
      aspects: specialtyAspects,
      isMatchingAspect: (aspect) =>
        this.aspectsUtilitiesService.isAspect({
          aspect,
          longitudeBody1,
          longitudeBody2,
        }),
    });
  }
}
