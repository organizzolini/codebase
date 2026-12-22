import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { symbolByMercurianPhase } from "../../../../../../symbol-perfective.constants";
import {
  EVENING_RISE_TAG,
  EVENING_SET_TAG,
  MERCURIAN_TAG,
  MERCURY_EVENING_VISIBILITY_DESCRIPTION,
  MERCURY_EVENING_VISIBILITY_PAIR_LABEL,
  MERCURY_EVENING_VISIBILITY_SUMMARY,
  MERCURY_MORNING_VISIBILITY_DESCRIPTION,
  MERCURY_MORNING_VISIBILITY_PAIR_LABEL,
  MERCURY_MORNING_VISIBILITY_SUMMARY,
  MORNING_RISE_TAG,
  MORNING_SET_TAG,
  PHASE_EVENT_BASE_TAGS,
  PHASE_EVENT_TIMEZONE,
} from "../../phases.constants";
import { PhaseCalculationService } from "../phase-calculation/phase-calculation.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { MercurianPhase } from "../../../../../../perfective.types";
import type {
  BuildPlanetPhaseEventArguments,
  MercurianPhaseEventArguments,
  PhaseParameters,
} from "../../phases.types";
import type { Moment } from "moment-timezone";

/**
 * Detects Mercurian phase transitions and visibility events.
 */
@Injectable()
export class MercurianPhaseService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly phaseCalculationService: PhaseCalculationService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
  ) {
    this.logger.setContext(MercurianPhaseService.name);
  }

  // 🔐 Private Fields

  private static readonly tags = PHASE_EVENT_BASE_TAGS;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Detects mercurian evening phases.
   */
  private detectMercurianEveningPhases(
    parameters: PhaseParameters,
    minute: Moment,
  ): DetectedCalendarEvent[] {
    const events: DetectedCalendarEvent[] = [];
    const checks: [boolean, MercurianPhase][] = [
      [
        this.phaseCalculationService.isEastwardConjunction(parameters),
        "superior conjunction",
      ],
      [this.phaseCalculationService.isEveningRise(parameters), "evening rise"],
      [
        this.phaseCalculationService.isEasternElongation(parameters),
        "eastern elongation",
      ],
      [
        this.phaseCalculationService.isEasternBrightest(parameters),
        "eastern brightest",
      ],
      [this.phaseCalculationService.isEveningSet(parameters), "evening set"],
    ];
    for (const [condition, phase] of checks) {
      if (condition) {
        events.push(
          this.buildMercurianPhaseEvent({ phase, timestamp: minute }),
        );
      }
    }
    return events;
  }

  /**
   * Detects mercurian morning phases.
   */
  private detectMercurianMorningPhases(
    parameters: PhaseParameters,
    minute: Moment,
  ): DetectedCalendarEvent[] {
    const events: DetectedCalendarEvent[] = [];
    const checks: [boolean, MercurianPhase][] = [
      [
        this.phaseCalculationService.isWestwardConjunction(parameters),
        "inferior conjunction",
      ],
      [this.phaseCalculationService.isMorningRise(parameters), "morning rise"],
      [
        this.phaseCalculationService.isWesternBrightest(parameters),
        "western brightest",
      ],
      [
        this.phaseCalculationService.isWesternElongation(parameters),
        "western elongation",
      ],
      [this.phaseCalculationService.isMorningSet(parameters), "morning set"],
    ];
    for (const [condition, phase] of checks) {
      if (condition) {
        events.push(
          this.buildMercurianPhaseEvent({ phase, timestamp: minute }),
        );
      }
    }
    return events;
  }

  // 🌎 Public Methods

  /**
   * Creates a calendar event for a Mercurian phase: Mercury's eight-phase cycle,
   * shorter than Venus's.
   */
  buildMercurianPhaseEvent(
    args: BuildPlanetPhaseEventArguments<MercurianPhase>,
  ): DetectedCalendarEvent {
    const { phase, timestamp } = args;

    const phaseCapitalized = _.startCase(phase);
    const phaseSymbol = symbolByMercurianPhase[phase];

    const description = `Mercury ${phaseCapitalized}`;
    const summary = `☿${phaseSymbol} ${description}`;

    const dateString = this.phaseCalculationService.formatTimeZoneIso(
      timestamp,
      PHASE_EVENT_TIMEZONE,
    );
    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: dateString,
      summary,
    });

    const mercurianPhaseEvent: DetectedCalendarEvent = {
      description,
      end: timestamp,
      start: timestamp,
      summary,
      tags: [...MercurianPhaseService.tags, MERCURIAN_TAG, phaseCapitalized],
    };
    return mercurianPhaseEvent;
  }

  /**
   * Derives mercurian evening progressive events.
   */
  getMercurianEveningProgressiveEvents(
    events: DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    const pairs = this.progressiveUtilitiesService.pairProgressiveEvents(
      this.phaseCalculationService.filterByTag(events, EVENING_RISE_TAG),
      this.phaseCalculationService.filterByTag(events, EVENING_SET_TAG),
      MERCURY_EVENING_VISIBILITY_PAIR_LABEL,
    );
    return pairs.map(([beginning, ending]) =>
      this.getMercuryEveningVisibilityDurationEvent(beginning, ending),
    );
  }

  /**
   * Derives mercurian morning progressive events.
   */
  getMercurianMorningProgressiveEvents(
    events: DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    const pairs = this.progressiveUtilitiesService.pairProgressiveEvents(
      this.phaseCalculationService.filterByTag(events, MORNING_RISE_TAG),
      this.phaseCalculationService.filterByTag(events, MORNING_SET_TAG),
      MERCURY_MORNING_VISIBILITY_PAIR_LABEL,
    );
    return pairs.map(([beginning, ending]) =>
      this.getMercuryMorningVisibilityDurationEvent(beginning, ending),
    );
  }

  /**
   * Produces Mercurian morning/evening phase events for one minute.
   */
  getMercurianPhaseEvents(
    args: MercurianPhaseEventArguments,
  ): DetectedCalendarEvent[] {
    const {
      mercuryCoordinateEphemeris,
      mercuryIlluminationEphemeris,
      minute,
      sunCoordinateEphemeris,
    } = args;

    const parameters = this.phaseCalculationService.gatherPhaseParameters({
      illuminationEphemeris: mercuryIlluminationEphemeris,
      minute,
      planetCoordinateEphemeris: mercuryCoordinateEphemeris,
      sunCoordinateEphemeris,
    });

    return [
      ...this.detectMercurianMorningPhases(parameters, minute),
      ...this.detectMercurianEveningPhases(parameters, minute),
    ];
  }

  /**
   * Derives mercurian phase progressive events.
   */
  getMercurianPhaseProgressiveEvents(
    events: DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    return [
      ...this.getMercurianMorningProgressiveEvents(events),
      ...this.getMercurianEveningProgressiveEvents(events),
    ];
  }

  /**
   * Derives mercury evening visibility duration event.
   */
  getMercuryEveningVisibilityDurationEvent(
    beginning: DetectedCalendarEvent,
    ending: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    return {
      description: MERCURY_EVENING_VISIBILITY_DESCRIPTION,
      end: ending.start,
      start: beginning.start,
      summary: MERCURY_EVENING_VISIBILITY_SUMMARY,
      tags: [
        ...MercurianPhaseService.tags,
        MERCURIAN_TAG,
        "Evening Visibility",
      ],
    };
  }

  /**
   * Derives mercury morning visibility duration event.
   */
  getMercuryMorningVisibilityDurationEvent(
    beginning: DetectedCalendarEvent,
    ending: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    return {
      description: MERCURY_MORNING_VISIBILITY_DESCRIPTION,
      end: ending.start,
      start: beginning.start,
      summary: MERCURY_MORNING_VISIBILITY_SUMMARY,
      tags: [
        ...MercurianPhaseService.tags,
        MERCURIAN_TAG,
        "Morning Visibility",
      ],
    };
  }
}
