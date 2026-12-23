import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { BoundarySearchService } from "../../../../../boundary-search/boundary-search.service";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import {
  COMPOUND_ASPECT_BODIES,
  TRACKED_PARTNERS_BY_BODY,
} from "../../aspects.constants";
import { AspectEdgesService } from "../aspect-edges/aspect-edges.service";

import type { SweepWindow } from "../../../../../boundary-search/boundary-search.types";
import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type { Moment } from "moment-timezone";

/**
 * Completes the stelliums a sweep window cuts off. A stellium also stops while
 * another body joins it, and that body's conjunctions can lie wholly outside
 * the window, where nothing else looks for them.
 */
@Injectable()
export class StelliumEdgesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly aspectEdgesService: AspectEdgesService,
    private readonly boundarySearchService: BoundarySearchService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * One stellium's boundaries, keeping outside the window only the one that
   * begins it at the window start and the one that ends it at the window end.
   */
  private completeStellium(
    boundaries: DetectedCalendarEvent[],
    window: SweepWindow,
  ): DetectedCalendarEvent[] {
    const ordered = _.sortBy(boundaries, (event) => event.start.valueOf());
    const lastBefore = ordered.findLast((event) =>
      event.start.isBefore(window.start),
    );
    const firstAfter = ordered.find((event) => event.start.isAfter(window.end));

    return [
      ...(lastBefore?.tags.includes("Forming") === true
        ? [this.moveToNearestJoin(lastBefore, -1, window.start)]
        : []),
      ...ordered.filter((event) =>
        event.start.isBetween(window.start, window.end, undefined, "[]"),
      ),
      ...(firstAfter?.tags.includes("Dissolving") === true
        ? [this.moveToNearestJoin(firstAfter, 1, window.end)]
        : []),
    ];
  }

  /**
   * The minute nearest `from` at which `joiner` is conjunct with every member;
   * undefined when there is none up to the limit.
   */
  private findJoin(args: {
    direction: -1 | 1;
    from: Moment;
    joiner: Body;
    limit: Moment;
    members: Body[];
  }): Moment | undefined {
    const { direction, from, joiner, limit, members } = args;
    const relativeSpeed = Math.max(
      ...members.map((member) =>
        this.aspectEdgesService.getRelativeSpeed(joiner, member),
      ),
    );

    return this.boundarySearchService.find({
      direction,
      from,
      isInside: (_minute, margin) => margin < 0,
      leapMinutes: (_minute, margin) =>
        this.boundarySearchService.getLeapMinutes(-margin, relativeSpeed),
      limit,
      measure: (minute) =>
        Math.min(
          ...members.map((member) =>
            this.aspectEdgesService.getOrbMarginAt(
              { aspect: "conjunct", bodies: [joiner, member] },
              minute,
            ),
          ),
        ),
      // A join can be brief, and the leaps cover the distance.
      stepMinutes: 1,
    })?.outside;
  }

  /** The bodies an event names in its tags. */
  private getMembers(event: DetectedCalendarEvent): Body[] {
    return event.tags
      .map((tag) => this.ephemerisConstantsService.bodyFromDisplayName(tag))
      .filter((body) => body !== undefined);
  }

  /**
   * The boundary at the minute nearest the window a body was joined to the
   * stellium, or as it is when none was in between.
   */
  private moveToNearestJoin(
    event: DetectedCalendarEvent,
    direction: -1 | 1,
    from: Moment,
  ): DetectedCalendarEvent {
    const members = this.getMembers(event);
    const joiners = COMPOUND_ASPECT_BODIES.filter((body) =>
      members.every((member) =>
        TRACKED_PARTNERS_BY_BODY.get(body)?.has(member),
      ),
    );
    let nearest = event.start;
    for (const joiner of joiners) {
      nearest =
        this.findJoin({ direction, from, joiner, limit: nearest, members }) ??
        nearest;
    }

    return { ...event, end: nearest, start: nearest };
  }

  // 🌎 Public Methods

  /**
   * The compound boundaries replayed around a window, with each stellium in
   * progress at its start or end given its true boundary there. Stelliums
   * wholly outside the window are left to the window that holds them.
   */
  complete(
    compoundEdges: DetectedCalendarEvent[],
    window: SweepWindow,
  ): DetectedCalendarEvent[] {
    const [stelliums, others] = _.partition(compoundEdges, (event) =>
      event.tags.includes("Stellium"),
    );
    const byMembers = _.groupBy(stelliums, (event) =>
      this.getMembers(event).toSorted().join("\u001F"),
    );

    return [
      ...others,
      ...Object.values(byMembers).flatMap((boundaries) =>
        this.completeStellium(boundaries, window),
      ),
    ];
  }
}
