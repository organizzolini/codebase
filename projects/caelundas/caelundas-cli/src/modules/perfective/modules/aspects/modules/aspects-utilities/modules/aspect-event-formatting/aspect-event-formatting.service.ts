import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  PHASE_SUFFIX_PATTERN,
  PHASE_WORD_PATTERN,
} from "../../../../aspects.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectPhase } from "../../../../aspects.types";
import type { LogData } from "@codebase/observability";
import type { Moment } from "moment-timezone";

/**
 * Centralized formatter for aspect-phase markers and aspect calendar event payloads.
 */
@Injectable()
export class AspectEventFormattingService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(EphemerisConstantsService)
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Resolve tag labels, description text, and emoji for an aspect phase.
   */
  private resolveAspectPhaseDetails(args: {
    aspectName: string;
    baseTags: string[];
    body1Capitalized: string;
    body2Capitalized: string;
    phase: AspectPhase;
  }): { description: string; tags: string[] } {
    const { aspectName, baseTags, body1Capitalized, body2Capitalized, phase } =
      args;

    if (phase === "perfective") {
      return {
        description: `${body1Capitalized} perfective ${aspectName} ${body2Capitalized}`,
        tags: [...baseTags, "Perfective"],
      };
    }

    if (phase === "forming") {
      return {
        description: `${body1Capitalized} forming ${aspectName} ${body2Capitalized}`,
        tags: [...baseTags, "Forming"],
      };
    }

    return {
      description: `${body1Capitalized} dissolving ${aspectName} ${body2Capitalized}`,
      tags: [...baseTags, "Dissolving"],
    };
  }

  // 🌎 Public Methods

  /**
   * Build a simple-aspect calendar event (major/minor/specialty/declination) with consistent labels and summary.
   */
  assembleSimpleAspectEvent(args: {
    aspectName: string;
    aspectSymbol: string;
    aspectTag:
      | "Declination Aspect"
      | "Major Aspect"
      | "Minor Aspect"
      | "Specialty Aspect";
    body1: Body;
    body2: Body;
    log: (message: string, data?: LogData) => void;
    phase: AspectPhase;
    timestamp: Moment;
  }): DetectedCalendarEvent {
    const {
      aspectName,
      aspectSymbol,
      aspectTag,
      body1,
      body2,
      log,
      phase,
      timestamp,
    } = args;

    const body1Capitalized =
      this.ephemerisConstantsService.bodyDisplayName(body1);
    const body2Capitalized =
      this.ephemerisConstantsService.bodyDisplayName(body2);
    const baseTags = [
      "Astronomy",
      "Astrology",
      "Simple Aspect",
      aspectTag,
      body1Capitalized,
      body2Capitalized,
      _.startCase(aspectName),
    ];
    const { description, tags } = this.resolveAspectPhaseDetails({
      aspectName,
      baseTags,
      body1Capitalized,
      body2Capitalized,
      phase,
    });
    const summary = `${symbolByBody[body1]}${aspectSymbol}${symbolByBody[body2]} ${description.replace(PHASE_WORD_PATTERN, "")}`;
    log("🗓️ Built a calendar event", {
      at: timestamp.toISOString(),
      summary,
    });

    return {
      description,
      end: timestamp,
      start: timestamp,
      summary,
      tags,
    };
  }

  /**
   * Builds the event of a compound aspect forming or dissolving, its symbols in
   * the order `bodies` gives.
   */
  buildCompoundBoundaryEvent(args: {
    bodies: readonly Body[];
    focalBody?: Body | undefined;
    name: string;
    phase: AspectPhase;
    symbol: string;
    tags: readonly string[];
    timestamp: Moment;
  }): DetectedCalendarEvent {
    const { bodies, focalBody, name, phase, symbol, tags, timestamp } = args;
    const bodyNames = _.sortBy(
      bodies.map((body) =>
        this.ephemerisConstantsService.bodyDisplayName(body),
      ),
    );
    const focalName =
      focalBody && this.ephemerisConstantsService.bodyDisplayName(focalBody);
    const focalNote = focalName ? ` (${focalName} focal)` : "";
    const title = `${bodyNames.join(", ")} ${name}`;
    const symbols = bodies.map((body) => symbolByBody[body]).join("");

    return {
      description: `${title} ${phase}${focalNote}`,
      end: timestamp,
      start: timestamp,
      summary: `${symbol}${symbols} ${title}${focalNote}`,
      tags: [
        "Astronomy",
        "Astrology",
        "Compound Aspect",
        ...tags,
        _.startCase(phase),
        ...bodyNames,
        ...(focalName ? [`${focalName} Focal`] : []),
      ],
    };
  }

  /**
   * Builds one progressive compound event from a forming and dissolving pair.
   */
  buildProgressiveCompoundEvent(args: {
    dissolving: DetectedCalendarEvent;
    forming: DetectedCalendarEvent;
  }): DetectedCalendarEvent {
    const { dissolving, forming } = args;

    return {
      description: forming.description.replace(PHASE_SUFFIX_PATTERN, ""),
      end: dissolving.start,
      start: forming.start,
      summary: forming.summary,
      tags: forming.tags.filter((tag) => tag !== "Forming"),
    };
  }
}
