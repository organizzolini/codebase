import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { ElongationSpansService } from "./modules/elongation-spans/elongation-spans.service";
import { InnerPlanetPhaseService } from "./modules/inner-planet-phase/inner-planet-phase.service";
import { MartianPhaseService } from "./modules/martian-phase/martian-phase.service";
import { PLANETARY_PHASE_TAG } from "./phases.constants";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  InnerPlanetPhaseEventArguments,
  MartianPhaseEventArguments,
} from "./phases.types";

/**
 * Orchestrates planetary phase event detection across Venus, Mercury, and Mars.
 */
@Injectable()
export class PhasesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly innerPlanetPhaseService: InnerPlanetPhaseService,
    private readonly martianPhaseService: MartianPhaseService,
    private readonly elongationSpansService: ElongationSpansService,
  ) {
    this.logger.setContext(PhasesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Pairs planetary rise and set events into visibility spans, and the
   * widening and closing halves of each apparition, Mars's at opposition.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    const planetaryPhaseEvents = events.filter((event) =>
      event.tags.includes(PLANETARY_PHASE_TAG),
    );
    const progressiveEvents = [
      ...this.innerPlanetPhaseService.detectProgressive(planetaryPhaseEvents),
      ...this.elongationSpansService.detectProgressive(planetaryPhaseEvents),
    ];

    this.logger.debug(
      "🔍 Detected progressive planetary phase events",
      undefined,
      { count: progressiveEvents.length },
    );

    return progressiveEvents;
  }

  /** Produces Venus's or Mercury's morning and evening phases at one minute. */
  getInnerPlanetPhaseEvents(
    args: InnerPlanetPhaseEventArguments,
  ): DetectedCalendarEvent[] {
    return this.innerPlanetPhaseService.getInnerPlanetPhaseEvents(args);
  }

  /**
   * Produces Martian phase events for one minute using precomputed phase parameters.
   */
  getMartianPhaseEvents(
    args: MartianPhaseEventArguments,
  ): DetectedCalendarEvent[] {
    return this.martianPhaseService.getMartianPhaseEvents(args);
  }
}
