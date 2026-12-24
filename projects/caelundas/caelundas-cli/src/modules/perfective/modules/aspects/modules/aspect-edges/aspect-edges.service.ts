import { Inject, Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { BoundarySearchService } from "../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import {
  maximumSpeedByBody,
  maximumSpeedFromSunByBody,
} from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-bodies.constants";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import {
  ASPECT_SEARCH_FAST_STEP_MINUTES,
  ASPECT_SEARCH_SLOW_STEP_MINUTES,
  aspectBodies,
  aspects,
  CLIPPED_NEIGHBOR_OFFSETS_DEGREES,
  COMPOUND_ASPECT_BODIES,
  SIMPLE_ASPECT_DETECTORS_TOKEN,
  SLOW_ASPECT_BODIES,
  TRACKED_PARTNERS_BY_BODY,
} from "../../aspects.constants";
import { AspectsUtilitiesService } from "../aspects-utilities/aspects-utilities.service";

import type { SweepWindow } from "../../../../../boundary-search/boundary-search.types";
import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";
import type {
  Aspect,
  AspectBodies,
  AspectEdge,
  AspectGroup,
  Boundary,
  SimpleAspectDetector,
} from "../../aspects.types";
import type { Moment } from "moment-timezone";

/**
 * Completes the simple aspects a sweep window cuts off: finds, by walking the
 * ephemeris, the minute an aspect in orb at the window start began or one in
 * orb at its end stops.
 */
@Injectable()
export class AspectEdgesService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(SIMPLE_ASPECT_DETECTORS_TOKEN)
    private readonly simpleAspectDetectors: SimpleAspectDetector[],
    private readonly aspectsUtilitiesService: AspectsUtilitiesService,
    private readonly boundarySearchService: BoundarySearchService,
    private readonly ephemerisService: EphemerisService,
    private readonly logger: LoggerService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {
    this.logger.setContext(AspectEdgesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the boundary event the detectors give a pair at a minute;
   * undefined, with a warning, when they give none.
   */
  private buildBoundaryEvent(
    group: AspectGroup,
    boundary: Boundary,
    edge: AspectEdge,
  ): DetectedCalendarEvent | undefined {
    const { isClipped, minute } = edge;
    const pair = aspectBodies.filter((body) => group.bodies.includes(body));
    const around = this.getEphemerisAround(minute, pair);
    const coordinateEphemerisByBody = isClipped
      ? this.clipEphemeris({ boundary, ephemeris: around, group, minute })
      : around;
    const label = boundary === "forming" ? "Forming" : "Dissolving";
    const event = this.simpleAspectDetectors
      .flatMap((detector) =>
        detector.detect({ bodies: pair, coordinateEphemerisByBody, minute }),
      )
      .find((candidate) => {
        const parsed = this.parseBoundary(candidate);
        return (
          parsed !== undefined &&
          this.keyOf(parsed.aspect, parsed.bodies) ===
            this.keyOf(group.aspect, group.bodies) &&
          candidate.tags.includes(label)
        );
      });

    if (event === undefined) {
      this.logger.warn("📐 Left an aspect edge without a boundary", undefined, {
        aspect: group.aspect,
        at: minute.toISOString(),
        bodies: group.bodies,
        boundary,
      });
    }

    return event;
  }

  /**
   * The ephemeris around a range's first or last minute, with the first body's
   * neighbor outside it moved out of every orb.
   */
  private clipEphemeris(args: {
    boundary: Boundary;
    ephemeris: Partial<Record<Body, CoordinateEphemeris>>;
    group: AspectGroup;
    minute: Moment;
  }): Partial<Record<Body, CoordinateEphemeris>> {
    const { boundary, ephemeris, group, minute } = args;
    const [body1, body2] = group.bodies;
    const neighbor = minute
      .clone()
      .add(boundary === "forming" ? -1 : 1, "minute")
      .toISOString();
    const clipped = EphemerisService.getBodyEphemeris(ephemeris, body1);
    const own = clipped[neighbor];
    const partner = this.ephemerisService.getCoordinateFromEphemeris(
      EphemerisService.getBodyEphemeris(ephemeris, body2),
      minute.toISOString(),
      "longitude",
    );
    const longitude =
      CLIPPED_NEIGHBOR_OFFSETS_DEGREES.map(
        (offset) => ((own?.longitude ?? 0) + offset) % 360,
      ).find((candidate) =>
        aspects.every(
          (aspect) =>
            !this.aspectsUtilitiesService.isAspect({
              aspect,
              longitudeBody1: candidate,
              longitudeBody2: partner,
            }),
        ),
      ) ?? 0;

    return {
      ...ephemeris,
      [body1]: {
        ...clipped,
        [neighbor]: { latitude: own?.latitude ?? 0, longitude },
      },
    };
  }

  /**
   * The boundary events one pair's aspect lacks, at the window start and end.
   */
  private completeGroup(
    group: AspectGroup,
    window: SweepWindow,
  ): DetectedCalendarEvent[] {
    const ordered = group.boundaries.toSorted(
      (first, second) => first.minute.valueOf() - second.minute.valueOf(),
    );
    const first = ordered.at(0)?.boundary;
    const last = ordered.at(-1)?.boundary;
    const beginsBeforeWindow = first === undefined || first === "dissolving";
    const endsAfterWindow = last === undefined || last === "forming";

    return [
      ...(beginsBeforeWindow ? [["forming", -1] as const] : []),
      ...(endsAfterWindow ? [["dissolving", 1] as const] : []),
    ].flatMap(([boundary, search]) => {
      const edge = this.findEdge({ group, search, window });
      const event =
        edge === undefined
          ? undefined
          : this.buildBoundaryEvent(group, boundary, edge);

      return event === undefined ? [] : [event];
    });
  }

  /**
   * The edge of a pair's orb, searching from a window edge; the range's first
   * or last minute when clipped.
   */
  private findEdge(args: {
    group: AspectGroup;
    search: -1 | 1;
    window: SweepWindow;
  }): AspectEdge | undefined {
    const { group, search, window } = args;
    const from = search === -1 ? window.start : window.end;
    if (this.getOrbMarginAt(group, from) < 0) {
      return undefined;
    }
    const slow = group.bodies.every((body) => SLOW_ASPECT_BODIES.has(body));
    const [body1, body2] = group.bodies;
    const relativeSpeed = this.getRelativeSpeed(body1, body2);
    const limit = this.boundarySearchService.getLimit(search, from);
    const bracket = this.boundarySearchService.find({
      direction: search,
      from,
      isInside: (_minute, margin) => margin >= 0,
      leapMinutes: (_minute, margin) =>
        this.boundarySearchService.getLeapMinutes(margin, relativeSpeed),
      limit,
      measure: (minute) => this.getOrbMarginAt(group, minute),
      stepMinutes: slow
        ? ASPECT_SEARCH_SLOW_STEP_MINUTES
        : ASPECT_SEARCH_FAST_STEP_MINUTES,
    });

    return bracket === undefined
      ? { isClipped: true, minute: limit }
      : { isClipped: false, minute: bracket.inside };
  }

  /**
   * The minute nearest `from`, up to the limit, at which another body is
   * conjunct with every member, and that body.
   */
  private findNearestJoin(args: {
    direction: -1 | 1;
    from: Moment;
    limit: Moment;
    members: Body[];
  }): undefined | { joiner: Body; minute: Moment } {
    const { direction, from, limit, members } = args;
    let nearest: undefined | { joiner: Body; minute: Moment };

    for (const joiner of COMPOUND_ASPECT_BODIES) {
      const partners = TRACKED_PARTNERS_BY_BODY.get(joiner);
      if (!members.every((member) => partners?.has(member))) {
        continue;
      }
      const relativeSpeed = Math.max(
        ...members.map((member) => this.getRelativeSpeed(joiner, member)),
      );
      const bracket = this.boundarySearchService.find({
        direction,
        from,
        isInside: (_minute, margin) => margin < 0,
        leapMinutes: (_minute, margin) =>
          this.boundarySearchService.getLeapMinutes(-margin, relativeSpeed),
        limit: nearest?.minute ?? limit,
        measure: (minute) =>
          Math.min(
            ...members.map((member) =>
              this.getOrbMarginAt(
                { aspect: "conjunct", bodies: [joiner, member] },
                minute,
              ),
            ),
          ),
        // A join can be brief, and the leaps cover the distance.
        stepMinutes: 1,
      });
      if (bracket !== undefined) {
        nearest = { joiner, minute: bracket.outside };
      }
    }

    return nearest;
  }

  /** The bodies an event names in its tags. */
  private getBodies(event: DetectedCalendarEvent): Body[] {
    return event.tags
      .map((tag) => this.ephemerisConstantsService.bodyFromDisplayName(tag))
      .filter((body) => body !== undefined);
  }

  /**
   * The bodies' coordinates at a minute and its neighbors, which is what the
   * detectors read.
   */
  private getEphemerisAround(
    minute: Moment,
    wanted: readonly Body[],
  ): Partial<Record<Body, CoordinateEphemeris>> {
    return this.ephemerisService.getCoordinateEphemerisByBody({
      bodies: [...wanted],
      end: minute.clone().add(1, "minute"),
      start: minute.clone().subtract(1, "minute"),
      timezone: "UTC",
    });
  }

  /** Degrees a pair can still close on its orb's edge at one minute. */
  private getOrbMarginAt(group: AspectBodies, minute: Moment): number {
    const [body1, body2] = group.bodies;
    const ephemeris = this.ephemerisService.getCoordinateEphemerisByBody({
      bodies: [body1, body2],
      end: minute,
      start: minute,
      timezone: "UTC",
    });
    const longitude = (body: Body): number =>
      this.ephemerisService.getCoordinateFromEphemeris(
        EphemerisService.getBodyEphemeris(ephemeris, body),
        minute.toISOString(),
        "longitude",
      );

    return this.aspectsUtilitiesService.getOrbMargin({
      aspect: group.aspect,
      longitudeBody1: longitude(body1),
      longitudeBody2: longitude(body2),
    });
  }

  /** The most degrees a day two bodies can close on each other. */
  private getRelativeSpeed(body1: Body, body2: Body): number {
    const fromSun =
      body1 === "sun"
        ? maximumSpeedFromSunByBody[body2]
        : body2 === "sun"
          ? maximumSpeedFromSunByBody[body1]
          : undefined;

    return fromSun ?? maximumSpeedByBody[body1] + maximumSpeedByBody[body2];
  }

  /**
   * Groups the simple aspects' boundaries by body pair and aspect, adding an
   * empty group for each aspect in orb at the window start.
   */
  private groupBoundaries(
    events: DetectedCalendarEvent[],
    active: AspectBodies[],
  ): AspectGroup[] {
    const groups = new Map<string, AspectGroup>();

    for (const { aspect, bodies: pair } of active) {
      groups.set(this.keyOf(aspect, pair), {
        aspect,
        bodies: pair,
        boundaries: [],
      });
    }

    for (const event of events) {
      const parsed = this.parseBoundary(event);
      if (parsed === undefined) {
        continue;
      }
      const key = this.keyOf(parsed.aspect, parsed.bodies);
      const group = groups.get(key) ?? {
        aspect: parsed.aspect,
        bodies: parsed.bodies,
        boundaries: [],
      };
      group.boundaries.push({
        boundary: parsed.boundary,
        minute: event.start,
      });
      groups.set(key, group);
    }

    return [...groups.values()];
  }

  /** A key shared by an aspect's events whatever order its bodies came in. */
  private keyOf(aspect: Aspect, pair: readonly Body[]): string {
    return [aspect, ...pair.toSorted()].join("\u001F");
  }

  /**
   * Reads a simple aspect's forming or dissolving event; undefined for any
   * other event.
   */
  private parseBoundary(
    event: DetectedCalendarEvent,
  ): undefined | { aspect: Aspect; bodies: [Body, Body]; boundary: Boundary } {
    const forming = event.tags.includes("Forming");
    const [body1, body2, ...rest] = this.getBodies(event);
    const aspect = event.tags
      .map((tag) => tag.toLowerCase())
      .find((tag): tag is Aspect =>
        this.aspectsUtilitiesService.isAspectName(tag),
      );

    if (
      !event.tags.includes("Simple Aspect") ||
      forming === event.tags.includes("Dissolving") ||
      aspect === undefined ||
      body1 === undefined ||
      body2 === undefined ||
      rest.length > 0
    ) {
      return undefined;
    }

    return {
      aspect,
      bodies: [body1, body2],
      boundary: forming ? "forming" : "dissolving",
    };
  }

  // 🌎 Public Methods

  /**
   * The forming and dissolving events a sweep window cut off, at their true
   * minutes.
   */
  complete(
    events: DetectedCalendarEvent[],
    window: SweepWindow,
  ): DetectedCalendarEvent[] {
    const minute = window.start;
    const coordinateEphemerisByBody = this.getEphemerisAround(
      minute,
      aspectBodies,
    );
    const active = this.simpleAspectDetectors.flatMap((detector) =>
      detector.detectActive({ coordinateEphemerisByBody, minute }),
    );
    const edgeEvents = this.groupBoundaries(events, active).flatMap((group) =>
      this.completeGroup(group, window),
    );

    this.logger.debug("📐 Completed aspect edges", undefined, {
      count: edgeEvents.length,
    });

    return edgeEvents;
  }

  /**
   * The conjunctions by which another body joins a stellium between the window
   * and a boundary replayed outside it, which the window's own aspects lack.
   */
  findJoins(
    compoundEdges: DetectedCalendarEvent[],
    window: SweepWindow,
  ): DetectedCalendarEvent[] {
    return compoundEdges
      .filter((event) => event.tags.includes("Stellium"))
      .flatMap((event) => {
        const limit = event.start;
        const isBefore = limit.isBefore(window.start);
        if (
          !(isBefore && event.tags.includes("Forming")) &&
          !(limit.isAfter(window.end) && event.tags.includes("Dissolving"))
        ) {
          return [];
        }
        const members = this.getBodies(event);
        const join = this.findNearestJoin({
          direction: isBefore ? -1 : 1,
          from: isBefore ? window.start : window.end,
          limit,
          members,
        });

        return join === undefined
          ? []
          : members.map((member) => ({ member, ...join }));
      })
      .flatMap(({ joiner, member, minute }) =>
        this.completeGroup(
          { aspect: "conjunct", bodies: [joiner, member], boundaries: [] },
          { end: minute, start: minute },
        ),
      );
  }
}
