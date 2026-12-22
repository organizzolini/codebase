import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  majorAspects,
  PHASE_WORD_PATTERN,
} from "../../../../aspects.constants";
import { symbolByMajorAspect } from "../../../../symbol-aspects.constants";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectPhase, MajorAspect } from "../../../../aspects.types";
import type { Moment } from "moment-timezone";

/**
 * Builds and formats major-aspect events.
 */
@Injectable()
export class MajorAspectEventService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly aspectsUtilitiesService: AspectsUtilitiesService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {
    this.logger.setContext(MajorAspectEventService.name);
  }

  // 🔐 Private Fields

  private readonly phaseMetadata = {
    dissolving: { label: "Dissolving", verb: "dissolving" },
    forming: { label: "Forming", verb: "forming" },
    perfective: { label: "Perfective", verb: "perfective" },
  } as const satisfies Record<AspectPhase, { label: string; verb: string }>;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Assembles one major-aspect event payload.
   */
  private assembleMajorAspectEvent(args: {
    body1: Body;
    body2: Body;
    majorAspect: MajorAspect;
    phase: AspectPhase;
    timestamp: Moment;
  }): DetectedCalendarEvent {
    const { description, summary, tags } = this.buildAspectEventParts({
      body1: args.body1,
      body2: args.body2,
      majorAspect: args.majorAspect,
      phase: args.phase,
    });
    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: args.timestamp.toISOString(),
      summary,
    });

    return {
      description,
      end: args.timestamp,
      start: args.timestamp,
      summary,
      tags,
    };
  }

  /**
   * Builds event tags, description, and summary for one aspect event.
   */
  private buildAspectEventParts(args: {
    body1: Body;
    body2: Body;
    majorAspect: MajorAspect;
    phase: AspectPhase;
  }): { description: string; summary: string; tags: string[] } {
    const { body1, body2, majorAspect, phase } = args;

    const body1Capitalized =
      this.ephemerisConstantsService.bodyDisplayName(body1);
    const body2Capitalized =
      this.ephemerisConstantsService.bodyDisplayName(body2);
    const body1Symbol = symbolByBody[body1];
    const body2Symbol = symbolByBody[body2];
    const majorAspectSymbol = symbolByMajorAspect[majorAspect];
    const { label, verb } = this.phaseMetadata[phase];
    const description = `${body1Capitalized} ${verb} ${majorAspect} ${body2Capitalized}`;

    return {
      description,
      summary: `${body1Symbol}${majorAspectSymbol}${body2Symbol} ${description.replace(PHASE_WORD_PATTERN, "")}`,
      tags: [
        "Astronomy",
        "Astrology",
        "Simple Aspect",
        "Major Aspect",
        body1Capitalized,
        body2Capitalized,
        _.startCase(majorAspect),
        label,
      ],
    };
  }

  // 🌎 Public Methods

  /**
   * Resolves and builds a typed major-aspect event for two body longitudes.
   */
  buildMajorAspectEvent(args: {
    body1: Body;
    body2: Body;
    longitudeBody1: number;
    longitudeBody2: number;
    phase: AspectPhase;
    timestamp: Moment;
  }): DetectedCalendarEvent {
    const { body1, body2, longitudeBody1, longitudeBody2, phase, timestamp } =
      args;
    const majorAspect = this.getMajorAspect({ longitudeBody1, longitudeBody2 });

    if (!majorAspect) {
      this.logger.error("📐 Missing major aspect", undefined, {
        at: timestamp.toISOString(),
        body1,
        body2,
        longitudeBody1,
        longitudeBody2,
      });
      throw new Error("No major aspect found");
    }

    return this.assembleMajorAspectEvent({
      body1,
      body2,
      majorAspect,
      phase,
      timestamp,
    });
  }

  /**
   * Returns the first in-orb major aspect for two longitudes.
   */
  getMajorAspect(args: {
    longitudeBody1: number;
    longitudeBody2: number;
  }): MajorAspect | null {
    const { longitudeBody1, longitudeBody2 } = args;

    for (const aspect of majorAspects) {
      if (
        this.aspectsUtilitiesService.isAspect({
          aspect,
          longitudeBody1,
          longitudeBody2,
        })
      ) {
        return aspect;
      }
    }

    return null;
  }
}
