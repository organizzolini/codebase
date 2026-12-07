import { Inject, Injectable } from "@nestjs/common";

import { AspectsService } from "../aspects/aspects.service";
import { BoundarySearchService } from "../ephemeris/modules/boundary-search/boundary-search.service";
import { AnnualSolarCycleService } from "../perfective/modules/annual-solar-cycle/annual-solar-cycle.service";
import { DailyCyclesService } from "../perfective/modules/daily-cycles/daily-cycles.service";
import { EclipsesService } from "../perfective/modules/eclipses/eclipses.service";
import { IngressesService } from "../perfective/modules/ingresses/ingresses.service";
import { MonthlyLunarCycleService } from "../perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service";
import { PhasesService } from "../perfective/modules/phases/phases.service";
import { RetrogradesService } from "../perfective/modules/retrogrades/retrogrades.service";
import { TwilightsService } from "../perfective/modules/twilights/twilights.service";
import { detectorFamilies } from "../perfective/perfective.constants";

import { EDGE_EVENTS_FINDERS_TOKEN } from "./progressive.constants";

import type { DetectedCalendarEvent } from "../calendar-events/calendar-events.types";
import type {
  EdgeEventsFinder,
  SweepWindow,
} from "../ephemeris/modules/boundary-search/boundary-search.types";
import type { Input } from "../input/input.types";
import type {
  DetectorFamily,
  PerfectiveOptions,
} from "../perfective/perfective.types";

/**
 * Aggregates progressive event detection from all sub-services.
 *
 * Progressive events (aspects, retrogrades, ingresses, phases, eclipses, etc.)
 * depend on perfective event data produced in the preceding pass. This service
 * fans out to each domain service and merges their results into a single array.
 */
@Injectable()
export class ProgressiveService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(EDGE_EVENTS_FINDERS_TOKEN)
    private readonly edgeEventsFinders: EdgeEventsFinder[],
    private readonly annualSolarCycleService: AnnualSolarCycleService,
    private readonly aspectsService: AspectsService,
    private readonly boundarySearchService: BoundarySearchService,
    private readonly dailyCyclesService: DailyCyclesService,
    private readonly eclipsesService: EclipsesService,
    private readonly ingressesService: IngressesService,
    private readonly monthlyLunarCycleService: MonthlyLunarCycleService,
    private readonly phasesService: PhasesService,
    private readonly retrogradesService: RetrogradesService,
    private readonly twilightsService: TwilightsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The perfective events with the boundary events the finders add outside
   * the sweep's window; as they are when there is no window.
   */
  private getEventsWithEdges(
    perfectiveEvents: DetectedCalendarEvent[],
    sweep: {
      families: ReadonlySet<DetectorFamily>;
      input: Input | undefined;
      window: SweepWindow | undefined;
    },
  ): DetectedCalendarEvent[] {
    const { families, input, window } = sweep;
    const edgeEvents: DetectedCalendarEvent[] = [];

    if (window !== undefined && input !== undefined) {
      for (const finder of this.edgeEventsFinders) {
        if (families.has(finder.family)) {
          edgeEvents.push(...finder.findEdgeEvents(window, input));
        }
      }
    }

    return this.boundarySearchService.withEdgeEvents(
      perfectiveEvents,
      edgeEvents,
    );
  }

  /**
   * The first and last minute the perfective sweep covered for an input: whole
   * local days from the start date through the end date.
   */
  private getSweepWindow(input: Input): SweepWindow {
    return {
      end: input.end.clone().tz(input.timezone).endOf("day").startOf("minute"),
      start: input.start.clone().tz(input.timezone).startOf("day"),
    };
  }

  // 🌎 Public Methods

  /**
   * Runs every domain's progressive detection, or only the families in
   * `options.families`; given the sweep's input, completes the spans its
   * window cuts off, leaving out any clipped to nothing.
   */
  detect(
    perfectiveEvents: DetectedCalendarEvent[],
    input?: Input,
    options: PerfectiveOptions = {},
  ): DetectedCalendarEvent[] {
    const { families = new Set(detectorFamilies) } = options;
    const window = input === undefined ? undefined : this.getSweepWindow(input);
    const events = this.getEventsWithEdges(perfectiveEvents, {
      families,
      input,
      window,
    });

    const builders: [DetectorFamily, () => DetectedCalendarEvent[]][] = [
      [
        "aspects",
        () => this.aspectsService.detectProgressive(perfectiveEvents, window),
      ],
      [
        "retrogrades",
        () =>
          this.retrogradesService.detectProgressive(perfectiveEvents, window),
      ],
      ["dailyCycles", () => this.dailyCyclesService.detectProgressive(events)],
      ["eclipses", () => this.eclipsesService.detectProgressive(events)],
      [
        "ingresses",
        () => this.ingressesService.detectProgressive(perfectiveEvents, window),
      ],
      [
        "lunarCycle",
        () => this.monthlyLunarCycleService.detectProgressive(events),
      ],
      ["twilights", () => this.twilightsService.detectProgressive(events)],
      ["phases", () => this.phasesService.detectProgressive(events)],
      [
        "solarCycle",
        () => this.annualSolarCycleService.detectProgressive(events),
      ],
    ];
    const spans = builders.flatMap(([family, build]) =>
      families.has(family) ? build() : [],
    );

    return window === undefined
      ? spans
      : spans.filter((span) => span.end.isAfter(span.start));
  }
}
