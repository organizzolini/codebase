import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import {
  aspectBodies as minorAspectBodies,
  minorAspects,
  PHASE_WORD_PATTERN,
} from "../../../../aspects.constants";
import { symbolByMinorAspect } from "../../../../symbol-aspects.constants";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { AspectEphemerisService } from "../../../aspects-utilities/modules/aspect-ephemeris/aspect-ephemeris.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectPhase, MinorAspect } from "../../../../aspects.types";
import type {
  AssembleMinorAspectEventArguments,
  ExtractAspectComponentsResult,
} from "../../minor-aspects.types";
import type { Moment } from "moment-timezone";

/** Event building and grouping helpers for {@link MinorAspectsService}. */
@Injectable()
export class MinorAspectsComposerService {
  // 🏗 Dependency Injection

  constructor(
    private readonly aspectEphemerisService: AspectEphemerisService,
    private readonly logger: LoggerService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly aspectsUtilitiesService: AspectsUtilitiesService,
  ) {
    this.logger.setContext(MinorAspectsComposerService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Assembles minor aspect event.
   */
  assembleMinorAspectEvent(
    args: AssembleMinorAspectEventArguments,
  ): DetectedCalendarEvent {
    const { body1, body2, minorAspect, phase, timestamp } = args;
    const body1Capitalized =
      this.ephemerisConstantsService.bodyDisplayName(body1);
    const body2Capitalized =
      this.ephemerisConstantsService.bodyDisplayName(body2);
    const baseTags = [
      "Astronomy",
      "Astrology",
      "Simple Aspect",
      "Minor Aspect",
      body1Capitalized,
      body2Capitalized,
      _.startCase(minorAspect),
    ];
    const { description, tags } = this.resolvePhaseDetails({
      baseTags,
      body1Capitalized,
      body2Capitalized,
      minorAspect,
      phase,
    });
    const summary = `${symbolByBody[body1]}${symbolByMinorAspect[minorAspect]}${symbolByBody[body2]} ${description.replace(PHASE_WORD_PATTERN, "")}`;
    this.logger.info("🗓️ Built a calendar event", undefined, {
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
   * Builds a stable grouping key from sorted bodies plus aspect name for pairing.
   */
  buildGroupKey(event: DetectedCalendarEvent): string {
    const bodiesCapitalized = _.sortBy(
      event.tags.filter((tag) =>
        minorAspectBodies
          .map((minorAspectBody) =>
            this.ephemerisConstantsService.bodyDisplayName(minorAspectBody),
          )
          .includes(tag),
      ),
    );
    const aspectCapitalized = event.tags.find((tag) =>
      minorAspects.map((minorAspect) => _.startCase(minorAspect)).includes(tag),
    );
    if (bodiesCapitalized.length === 2 && aspectCapitalized) {
      return `${bodiesCapitalized[0]}-${aspectCapitalized}-${bodiesCapitalized[1]}`;
    }
    return "";
  }

  /**
   * Casts aspect components to types.
   */
  castAspectComponentsToTypes(args: {
    aspectCapitalized: string;
    body1Capitalized: string;
    body2Capitalized: string;
    tags: string[];
  }): { aspect: MinorAspect; body1: Body; body2: Body } {
    const { aspectCapitalized, body1Capitalized, body2Capitalized, tags } =
      args;
    const aspectLower = aspectCapitalized.toLowerCase();
    const body1Lower = body1Capitalized.toLowerCase();
    const body2Lower = body2Capitalized.toLowerCase();
    if (
      !this.aspectsUtilitiesService.isMinorAspectName(aspectLower) ||
      !this.ephemerisConstantsService.isBody(body1Lower) ||
      !this.ephemerisConstantsService.isBody(body2Lower)
    ) {
      throw new Error(
        `Could not extract typed values from tags: ${tags.join(", ")}`,
      );
    }
    return { aspect: aspectLower, body1: body1Lower, body2: body2Lower };
  }

  /**
   * Extracts aspect components.
   */
  extractAspectComponents(tags: string[]): ExtractAspectComponentsResult {
    const bodiesCapitalized = tags
      .filter((c: string) =>
        minorAspectBodies
          .map((b: string) => this.ephemerisConstantsService.bodyDisplayName(b))
          .includes(c),
      )
      .toSorted();
    const aspectCapitalized = tags.find((c: string) =>
      minorAspects.map((a: string) => _.startCase(a)).includes(c),
    );
    if (bodiesCapitalized.length !== 2 || !aspectCapitalized)
      throw new Error(`Could not extract aspect info: ${tags.join(", ")}`);
    const body1Capitalized = bodiesCapitalized[0] ?? "";
    const body2Capitalized = bodiesCapitalized[1] ?? "";
    const { aspect, body1, body2 } = this.castAspectComponentsToTypes({
      aspectCapitalized,
      body1Capitalized,
      body2Capitalized,
      tags,
    });
    return {
      aspect,
      aspectCapitalized,
      body1,
      body1Capitalized,
      body2,
      body2Capitalized,
    };
  }

  /**
   * Returns previous/current/next longitudes for one body at minute resolution.
   */
  getLongitudesWindowForBody(args: {
    body: Body;
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
    nextMinute: Moment;
    previousMinute: Moment;
  }): { current: number; next: number; previous: number } {
    return this.aspectEphemerisService.getLongitudesWindowForBody(args);
  }

  /**
   * Creates one minor-aspect duration event from a matched forming/dissolving pair.
   */
  getMinorAspectProgressiveEvent(
    beginning: DetectedCalendarEvent,
    ending: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    const { aspectCapitalized, body1Capitalized, body2Capitalized } =
      this.extractAspectComponents(beginning.tags);

    return {
      description: beginning.description.replace(PHASE_WORD_PATTERN, ""),
      end: ending.start,
      start: beginning.start,
      summary: beginning.summary.replace(PHASE_WORD_PATTERN, ""),
      tags: [
        "Astronomy",
        "Astrology",
        "Simple Aspect",
        "Minor Aspect",
        body1Capitalized,
        body2Capitalized,
        aspectCapitalized,
      ],
    };
  }

  /**
   * Processes aspect group.
   */
  processAspectGroup(
    aspectGroupKey: string,
    aspectGroupEvents: DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    if (!aspectGroupKey) {
      return [];
    }
    const formingEvents = aspectGroupEvents.filter((event) =>
      event.tags.includes("Forming"),
    );
    const dissolvingEvents = aspectGroupEvents.filter((event) =>
      event.tags.includes("Dissolving"),
    );
    const pairs = this.progressiveUtilitiesService.pairProgressiveEvents(
      formingEvents,
      dissolvingEvents,
      `minor aspect ${aspectGroupKey}`,
    );
    return pairs.map(([beginning, ending]) =>
      this.getMinorAspectProgressiveEvent(beginning, ending),
    );
  }

  /**
   * Resolves phase details.
   */
  resolvePhaseDetails(args: {
    baseTags: string[];
    body1Capitalized: string;
    body2Capitalized: string;
    minorAspect: MinorAspect;
    phase: AspectPhase;
  }): { description: string; tags: string[] } {
    const { baseTags, body1Capitalized, body2Capitalized, minorAspect, phase } =
      args;
    if (phase === "perfective") {
      return {
        description: `${body1Capitalized} perfective ${minorAspect} ${body2Capitalized}`,
        tags: [...baseTags, "Perfective"],
      };
    }
    if (phase === "forming") {
      return {
        description: `${body1Capitalized} forming ${minorAspect} ${body2Capitalized}`,
        tags: [...baseTags, "Forming"],
      };
    }
    return {
      description: `${body1Capitalized} dissolving ${minorAspect} ${body2Capitalized}`,
      tags: [...baseTags, "Dissolving"],
    };
  }
}
