import { Inject, Injectable } from "@nestjs/common";

import { BoundarySearchService } from "../../../../../boundary-search/boundary-search.service";
import { AspectsService } from "../../../../../perfective/modules/aspects/aspects.service";
import { DeclinationAspectsService } from "../../../../../perfective/modules/aspects/modules/declination-aspects/declination-aspects.service";
import { DailyCyclesService } from "../../../../../perfective/modules/daily-cycles/daily-cycles.service";
import { EclipsesService } from "../../../../../perfective/modules/eclipses/eclipses.service";
import { AnnualSolarCycleService } from "../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service";
import { IngressesService } from "../../../../../perfective/modules/orbital-events/modules/ingresses/ingresses.service";
import { MonthlyLunarCycleService } from "../../../../../perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service";
import { PhasesService } from "../../../../../perfective/modules/orbital-events/modules/phases/phases.service";
import { RetrogradesService } from "../../../../../perfective/modules/orbital-events/modules/retrogrades/retrogrades.service";
import { TwilightsService } from "../../../../../perfective/modules/twilights/twilights.service";
import { detectorFamilies } from "../../../../../perfective/perfective.constants";

import {
  BOUNDARY_TAG,
  EDGE_EVENTS_FINDERS_TOKEN,
  SPAN_BOUNDARY_RULES,
  SPAN_ONLY_INSTANT_TAGS,
} from "./progressive.constants";

import type {
  EdgeEventsFinder,
  SweepWindow,
} from "../../../../../boundary-search/boundary-search.types";
import type { Input } from "../../../../../input/input.types";
import type {
  DetectorFamily,
  PerfectiveOptions,
} from "../../../../../perfective/perfective.types";
import type { DetectedCalendarEvent } from "../../../../calendar-events.types";
import type { SpanBoundaryRule } from "./progressive.types";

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
    private readonly declinationAspectsService: DeclinationAspectsService,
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

  /** The minutes the spans of a rule start and end on. */
  private collectEdges(
    rule: SpanBoundaryRule,
    spans: readonly DetectedCalendarEvent[],
  ): { ends: Set<number>; starts: Set<number> } {
    const ends = new Set<number>();
    const starts = new Set<number>();
    for (const span of spans) {
      if (!this.isInstant(span) && this.hasAnyTag(span, rule.spans)) {
        starts.add(span.start.valueOf());
        ends.add(span.end.valueOf());
      }
    }

    return { ends, starts };
  }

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

  // 🌎 Public Methods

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

  /** Whether the event carries any of the tags. */
  private hasAnyTag(
    event: DetectedCalendarEvent,
    tags: readonly string[],
  ): boolean {
    return tags.some((tag) => event.tags.includes(tag));
  }

  // 🔏 Private Span Boundary Helpers

  /** Whether an instant of the rule's family sits on a span edge. */
  private isBoundary(
    instant: DetectedCalendarEvent,
    rule: SpanBoundaryRule,
    edges: { ends: Set<number>; starts: Set<number> },
  ): boolean {
    if (!this.hasAnyTag(instant, rule.instants)) {
      return false;
    }
    const minute = instant.start.valueOf();

    return (
      (rule.edge !== "end" && edges.starts.has(minute)) ||
      (rule.edge !== "start" && edges.ends.has(minute))
    );
  }

  /** Whether the event has no duration. */
  private isInstant(event: DetectedCalendarEvent): boolean {
    return event.start.valueOf() === event.end.valueOf();
  }

  /**
   * Runs every domain's progressive detection, or only the families in
   * `options.families`; given the sweep's input, completes the spans its
   * window cuts off, leaving out any empty or outside the window.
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
      [
        "declinationAspects",
        () => this.declinationAspectsService.detectProgressive(events),
      ],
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

    // Far edge points can pair into spans wholly outside the window.
    return window === undefined
      ? spans
      : spans.filter(
          ({ end, start }) =>
            end.isAfter(start) &&
            !end.isBefore(window.start) &&
            !start.isAfter(window.end),
        );
  }

  /**
   * The perfective moments a span starts or ends on, and the stations, each as
   * a copy tagged {@link BOUNDARY_TAG}. Nothing is dropped: the caller stores
   * these copies again, and the built-in views leave that attribute out.
   */
  tagSpanBoundaries(
    perfectiveEvents: readonly DetectedCalendarEvent[],
    spans: readonly DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    const edges = SPAN_BOUNDARY_RULES.map((rule) =>
      this.collectEdges(rule, spans),
    );

    return perfectiveEvents
      .filter(
        (event) =>
          this.isInstant(event) &&
          (this.hasAnyTag(event, SPAN_ONLY_INSTANT_TAGS) ||
            SPAN_BOUNDARY_RULES.some((rule, index) => {
              const ruleEdges = edges[index];

              return (
                ruleEdges !== undefined &&
                this.isBoundary(event, rule, ruleEdges)
              );
            })),
      )
      .map((event) => ({ ...event, tags: [...event.tags, BOUNDARY_TAG] }));
  }
}
