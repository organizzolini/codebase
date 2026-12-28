import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { symbolByInnerPlanetPhase } from "../../../../../../symbol-perfective.constants";
import {
  ELONGATION_PLANETS,
  ELONGATION_SIDES,
  PHASE_EVENT_BASE_TAGS,
  PHASE_EVENT_TIMEZONE,
} from "../../phases.constants";
import { PhaseCalculationService } from "../phase-calculation/phase-calculation.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { InnerPlanetPhase } from "../../../../../../perfective.types";
import type {
  InnerPlanet,
  InnerPlanetPhaseEventArguments,
  PhaseParameters,
} from "../../phases.types";
import type { Moment } from "moment-timezone";

/**
 * Detects the phases and visibility of the planets inside Earth's orbit, Venus
 * and Mercury.
 */
@Injectable()
export class InnerPlanetPhaseService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly phaseCalculationService: PhaseCalculationService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
  ) {
    this.logger.setContext(InnerPlanetPhaseService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds the event of one phase of a planet. */
  private buildPhaseEvent(
    planet: InnerPlanet,
    phase: InnerPlanetPhase,
    timestamp: Moment,
  ): DetectedCalendarEvent {
    const phaseCapitalized = _.startCase(phase);
    const description = `${planet.name} ${phaseCapitalized}`;
    const summary = `${planet.symbol}${symbolByInnerPlanetPhase[phase]} ${description}`;
    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: this.phaseCalculationService.formatTimeZoneIso(
        timestamp,
        PHASE_EVENT_TIMEZONE,
      ),
      summary,
    });

    return {
      description,
      end: timestamp,
      start: timestamp,
      summary,
      tags: [...PHASE_EVENT_BASE_TAGS, planet.marker, phaseCapitalized],
    };
  }

  /** The evening phases, east of the Sun, a planet reaches at a minute. */
  private listEveningPhases(parameters: PhaseParameters): InnerPlanetPhase[] {
    const calculation = this.phaseCalculationService;
    const checks: [boolean, InnerPlanetPhase][] = [
      [calculation.isEastwardConjunction(parameters), "superior conjunction"],
      [calculation.isEveningRise(parameters), "evening rise"],
      [calculation.isEasternElongation(parameters), "eastern elongation"],
      [calculation.isEasternBrightest(parameters), "eastern brightest"],
      [calculation.isEveningSet(parameters), "evening set"],
    ];

    return checks.filter(([isReached]) => isReached).map(([, phase]) => phase);
  }

  /** The morning phases, west of the Sun, a planet reaches at a minute. */
  private listMorningPhases(parameters: PhaseParameters): InnerPlanetPhase[] {
    const calculation = this.phaseCalculationService;
    const checks: [boolean, InnerPlanetPhase][] = [
      [calculation.isWestwardConjunction(parameters), "inferior conjunction"],
      [calculation.isMorningRise(parameters), "morning rise"],
      [calculation.isWesternBrightest(parameters), "western brightest"],
      [calculation.isWesternElongation(parameters), "western elongation"],
      [calculation.isMorningSet(parameters), "morning set"],
    ];

    return checks.filter(([isReached]) => isReached).map(([, phase]) => phase);
  }

  // 🌎 Public Methods

  /** The spans each planet is visible for, from each rise to its set. */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    return ELONGATION_PLANETS.flatMap((planet) => {
      const planetEvents = this.phaseCalculationService.filterByTag(
        events,
        planet.marker,
      );

      return ELONGATION_SIDES.flatMap((side) => {
        const visibility = `${side.name} Visibility`;
        const title = `${planet.name} ${side.name} Star`;

        return this.progressiveUtilitiesService
          .pairProgressiveEvents(
            this.phaseCalculationService.filterByTag(
              planetEvents,
              side.riseTag,
            ),
            this.phaseCalculationService.filterByTag(planetEvents, side.setTag),
            `${planet.name} ${visibility}`,
          )
          .map(([beginning, ending]) => ({
            description: `${title} (${visibility})`,
            end: ending.start,
            start: beginning.start,
            summary: `${planet.symbol}${side.symbol} ${title}`,
            tags: [...PHASE_EVENT_BASE_TAGS, planet.marker, visibility],
          }));
      });
    });
  }

  /** The phases a planet reaches at a minute. */
  getInnerPlanetPhaseEvents(
    args: InnerPlanetPhaseEventArguments,
  ): DetectedCalendarEvent[] {
    const { planet, ...ephemerides } = args;
    const parameters =
      this.phaseCalculationService.gatherPhaseParameters(ephemerides);

    return [
      ...this.listMorningPhases(parameters),
      ...this.listEveningPhases(parameters),
    ].map((phase) => this.buildPhaseEvent(planet, phase, ephemerides.minute));
  }
}
