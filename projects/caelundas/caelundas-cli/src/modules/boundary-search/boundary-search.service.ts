import { Injectable } from "@nestjs/common";
import moment from "moment-timezone";

import {
  MILLISECONDS_PER_MINUTE,
  MINUTES_PER_DAY,
} from "../../caelundas-cli.constants";
import { maximumDate, minimumDate } from "../input/input.constants";

import {
  BOUNDARY_PROBE_OFFSETS_MINUTES,
  LIMIT_EXTENSION_DAYS,
  PROBE_GRID_MINUTES,
  SPEED_SAFETY_FACTOR,
} from "./boundary-search.constants";

import type { DetectedCalendarEvent } from "../calendar-events/calendar-events.types";
import type {
  BoundaryBracket,
  BoundarySearchArguments,
  EdgeEventsArguments,
  SweepWindow,
} from "./boundary-search.types";
import type { Moment } from "moment-timezone";

/**
 * Finds where a state of the sky starts or stops holding, one probe step at a
 * time, then narrows the step that held the change down to the minute.
 */
@Injectable()
export class BoundarySearchService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Runs the family's detector on the minutes around a bracket, outside first,
   * until one names the boundary.
   */
  private detectBoundary(
    args: EdgeEventsArguments,
    bracket: BoundaryBracket,
  ): DetectedCalendarEvent | undefined {
    const { detectAt, isBoundary = () => true } = args;

    for (const base of [bracket.outside, bracket.inside]) {
      for (const offset of BOUNDARY_PROBE_OFFSETS_MINUTES) {
        const event = detectAt(base.clone().add(offset, "minutes")).find(
          (candidate) => isBoundary(candidate),
        );
        if (event !== undefined) {
          return event;
        }
      }
    }

    return undefined;
  }

  /** An event's identity: its minute and its tags, in any order. */
  private eventKey(event: DetectedCalendarEvent): string {
    return [event.start.valueOf(), ...event.tags.toSorted()].join("\u001F");
  }

  /**
   * The next minute to probe, on a grid shared by every walk, so the ephemeris
   * remembers it. Never past the leap or one step.
   */
  private getNextProbe(args: {
    direction: -1 | 1;
    inside: number;
    leapMinutes: number;
    stepMinutes: number;
  }): number {
    const { direction, inside, leapMinutes, stepMinutes } = args;
    const gridMinutes =
      PROBE_GRID_MINUTES.find(
        (grid) => grid >= stepMinutes && grid * 2 <= leapMinutes,
      ) ?? stepMinutes;
    const reach = Math.max(leapMinutes, gridMinutes) * MILLISECONDS_PER_MINUTE;
    const grid = gridMinutes * MILLISECONDS_PER_MINUTE;
    // Old zone offsets carry seconds, which every minute of a sweep then has.
    const seconds = moment.utc(inside).seconds() * 1000;
    const ahead = direction * (inside - seconds) + reach;

    return direction * Math.floor(ahead / grid) * grid + seconds;
  }

  /**
   * Halves the gap between a minute inside the state and one outside it until
   * it is no wider than the resolution.
   */
  private narrow(
    args: BoundarySearchArguments,
    bracket: { inside: number; outside: number },
  ): BoundaryBracket {
    const { isInside, measure, resolutionMinutes = 1 } = args;
    const resolution = resolutionMinutes * MILLISECONDS_PER_MINUTE;
    let { inside, outside } = bracket;

    while (Math.abs(outside - inside) > resolution) {
      // A limit off the walk's seconds can leave a gap of one to two minutes.
      const half =
        Math.trunc((outside - inside) / 2 / MILLISECONDS_PER_MINUTE) ||
        Math.sign(outside - inside);
      const middle = inside + half * MILLISECONDS_PER_MINUTE;
      const minute = moment.utc(middle);
      if (isInside(minute, measure?.(minute) ?? Number.NaN)) {
        inside = middle;
      } else {
        outside = middle;
      }
    }

    return { inside: moment.utc(inside), outside: moment.utc(outside) };
  }

  // 🌎 Public Methods

  /**
   * An event with its start and end pulled back to the range's limits, so a
   * span whose boundary lies past one is clipped.
   */
  clip(
    event: DetectedCalendarEvent,
    window: SweepWindow,
  ): DetectedCalendarEvent {
    const first = this.getLimit(-1, window.start);
    const last = this.getLimit(1, window.end);
    const bound = (minute: Moment): Moment =>
      moment.min(moment.max(minute, first), last);
    const start = bound(event.start);
    const end = bound(event.end);

    return start.isSame(event.start) && end.isSame(event.end)
      ? event
      : { ...event, end, start };
  }

  // A state that stops and resumes inside one probe step goes unseen, so the
  // step must be shorter than the shortest absence.
  /**
   * Walks from a minute the state holds at until it stops, and returns the
   * minutes the change falls between; undefined at the limit.
   */
  find(args: BoundarySearchArguments): BoundaryBracket | undefined {
    const {
      direction,
      from,
      isInside,
      leapMinutes,
      limit,
      measure,
      stepMinutes,
    } = args;
    const end = limit.valueOf();
    const read = (minute: Moment): number => measure?.(minute) ?? Number.NaN;
    let inside = from.valueOf();
    let measured = read(from);

    while (direction * (end - inside) > 0) {
      const next = this.getNextProbe({
        direction,
        inside,
        leapMinutes: leapMinutes?.(moment.utc(inside), measured) ?? 0,
        stepMinutes,
      });
      const probe = direction === 1 ? Math.min(next, end) : Math.max(next, end);
      const probed = moment.utc(probe);
      measured = read(probed);
      if (!isInside(probed, measured)) {
        return this.narrow(args, { inside, outside: probe });
      }
      inside = probe;
    }

    return undefined;
  }

  /**
   * Like find, but walks past the limit to find a boundary it cuts off;
   * undefined when none lies in the extension.
   */
  findBeyondLimit(
    args: Omit<BoundarySearchArguments, "limit">,
  ): BoundaryBracket | undefined {
    const { direction, from } = args;

    return this.find({
      ...args,
      limit: this.getLimit(direction, from)
        .clone()
        .add(direction * LIMIT_EXTENSION_DAYS, "days"),
    });
  }

  /**
   * The boundary events just outside a sweep: where its first minute's state
   * began and its last minute's ends, clipped to the limit.
   */
  findEdgeEvents(args: EdgeEventsArguments): DetectedCalendarEvent[] {
    const { stateAt, stepMinutes, window } = args;
    const searches = [
      { direction: -1, from: window.start },
      { direction: 1, from: window.end },
    ] as const;

    return searches.flatMap(({ direction, from }) => {
      const state = stateAt(from);
      const bracket = this.findBeyondLimit({
        direction,
        from,
        isInside: (minute: Moment) => stateAt(minute) === state,
        stepMinutes,
      });
      const event =
        bracket === undefined ? undefined : this.detectBoundary(args, bracket);

      return event === undefined ? [] : [this.clip(event, window)];
    });
  }

  /**
   * Minutes a body moving at most `speedDegreesPerDay` surely stays inside a
   * boundary `distanceDegrees` away, with a safety margin.
   */
  getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number {
    return Math.max(
      0,
      Math.floor(
        (distanceDegrees / (speedDegreesPerDay * SPEED_SAFETY_FACTOR)) *
          MINUTES_PER_DAY,
      ),
    );
  }

  /**
   * The range's first or last minute, where a span is clipped; a window
   * reaching past it keeps its own edge.
   */
  getLimit(direction: -1 | 1, edge: Moment): Moment {
    return direction === 1
      ? moment.max(
          moment.utc(maximumDate).endOf("day").startOf("minute"),
          moment.utc(edge),
        )
      : moment.min(moment.utc(minimumDate), moment.utc(edge));
  }

  /**
   * The events with each of the extra ones the sweep did not already detect, so
   * a boundary found on the window's edge counts once.
   */
  public withEdgeEvents(
    events: readonly DetectedCalendarEvent[],
    extra: readonly DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    const known = new Set(events.map((event) => this.eventKey(event)));

    return [
      ...events,
      ...extra.filter((event) => {
        const key = this.eventKey(event);
        const isNew = !known.has(key);
        known.add(key);
        return isNew;
      }),
    ];
  }
}
