import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { PHASE_WORD_PATTERN } from "../../../../aspects.constants";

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
   * Builds one progressive compound event from a forming and dissolving pair.
   */
  buildProgressiveCompoundEvent(args: {
    descriptionCaseInsensitive?: boolean;
    dissolving: DetectedCalendarEvent;
    forming: DetectedCalendarEvent;
  }): DetectedCalendarEvent {
    const { descriptionCaseInsensitive = false, dissolving, forming } = args;
    const descriptionPattern = descriptionCaseInsensitive
      ? / (forming|exact|dissolving)$/i
      : / (forming|exact|dissolving)$/;

    return {
      description: forming.description.replace(descriptionPattern, ""),
      end: dissolving.start,
      start: forming.start,
      summary: this.spanTitle(forming.summary),
      tags: forming.tags.filter(
        (tag) =>
          tag !== "Forming" && tag !== "Perfective" && tag !== "Dissolving",
      ),
    };
  }

  /**
   * Return the first aspect whose angular condition matches the two longitudes.
   */
  findFirstMatchingAspect<TAspect extends string>(args: {
    aspects: readonly TAspect[];
    isMatchingAspect: (aspect: TAspect) => boolean;
  }): null | TAspect {
    const { aspects, isMatchingAspect } = args;

    for (const aspect of aspects) {
      if (isMatchingAspect(aspect)) {
        return aspect;
      }
    }

    return null;
  }

  /**
   * Turns a boundary title into its span's title, stripping any phase word the
   * boundary still carries.
   */
  spanTitle(boundarySummary: string): string {
    return boundarySummary.replace(PHASE_WORD_PATTERN, "");
  }
}
