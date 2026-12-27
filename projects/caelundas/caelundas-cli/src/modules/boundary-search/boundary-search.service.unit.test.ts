import moment from "moment-timezone";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "./boundary-search.service";

import type { DetectedCalendarEvent } from "../calendar-events/calendar-events.types";
import type { Moment } from "moment-timezone";

const MINUTE = 60_000;
const origin = moment.utc("2026-01-01T00:00:00Z");
const at = (minutes: number): Moment =>
  moment.utc(origin.valueOf() + minutes * MINUTE);

const eventAt = (minute: number, tags: string[]): DetectedCalendarEvent => {
  const start = moment.utc("2026-01-01T00:00:00Z").add(minute, "minutes");
  return { description: "d", end: start, start, summary: "s", tags };
};

describe(BoundarySearchService, () => {
  /** A state that holds through `last` minutes after the origin. */
  const holdsThrough =
    (last: number) =>
    (minute: Moment): boolean =>
      minute.valueOf() <= at(last).valueOf();

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BoundarySearchService);

    expect(instance).toBeInstanceOf(BoundarySearchService);
  });

  it("finds the last minute a state holds at, searching forward", async () => {
    const { instance } = await buildTestingModule(BoundarySearchService);

    const bracket = instance.find({
      direction: 1,
      from: at(0),
      isInside: holdsThrough(4321),
      limit: at(100_000),
      stepMinutes: 1440,
    });

    expect(bracket?.inside.toISOString()).toBe(at(4321).toISOString());
    expect(bracket?.outside.toISOString()).toBe(at(4322).toISOString());
  });

  it("finds the first minute a state holds at, searching backward", async () => {
    const { instance } = await buildTestingModule(BoundarySearchService);

    const bracket = instance.find({
      direction: -1,
      from: at(0),
      isInside: (minute) => minute.valueOf() >= at(-3001).valueOf(),
      limit: at(-100_000),
      stepMinutes: 1440,
    });

    expect(bracket?.inside.toISOString()).toBe(at(-3001).toISOString());
    expect(bracket?.outside.toISOString()).toBe(at(-3002).toISOString());
  });

  it("probes the limit itself before giving up", async () => {
    const { instance } = await buildTestingModule(BoundarySearchService);
    const isInside = vi.fn<(minute: Moment, measured: number) => boolean>(
      holdsThrough(499),
    );

    const bracket = instance.find({
      direction: 1,
      from: at(0),
      isInside,
      limit: at(500),
      stepMinutes: 1440,
    });

    expect(isInside).toHaveBeenCalledWith(at(500), Number.NaN);
    expect(bracket?.inside.toISOString()).toBe(at(499).toISOString());
  });

  it("returns undefined when the state holds all the way to the limit", async () => {
    const { instance } = await buildTestingModule(BoundarySearchService);

    expect(
      instance.find({
        direction: 1,
        from: at(0),
        isInside: () => true,
        limit: at(10_000),
        stepMinutes: 1440,
      }),
    ).toBeUndefined();
  });

  it("stops narrowing at a coarser resolution when one is given", async () => {
    const { instance } = await buildTestingModule(BoundarySearchService);

    const bracket = instance.find({
      direction: 1,
      from: at(0),
      isInside: holdsThrough(2000),
      limit: at(100_000),
      resolutionMinutes: 1440,
      stepMinutes: 1440,
    });

    expect(bracket?.inside.toISOString()).toBe(at(1440).toISOString());
    expect(bracket?.outside.toISOString()).toBe(at(2880).toISOString());
  });

  it("measures each probed minute once for the state test and the leap", async () => {
    const { instance } = await buildTestingModule(BoundarySearchService);
    const measure = vi.fn<(minute: Moment) => number>((minute) =>
      minute.diff(at(0), "minutes"),
    );

    const bracket = instance.find({
      direction: 1,
      from: at(0),
      isInside: (_minute, minutes) => minutes <= 4321,
      leapMinutes: (_minute, minutes) => (minutes < 4000 ? 1000 : 0),
      limit: at(10_000),
      measure,
      stepMinutes: 60,
    });

    expect(bracket?.inside.valueOf()).toBe(at(4321).valueOf());
    const minutes = measure.mock.calls.map(([minute]) => minute.valueOf());
    expect(minutes.length).toBeGreaterThan(0);
    expect(minutes).toHaveLength(new Set(minutes).size);
  });

  it("probes the same minutes from two starts, landing leaps on a shared grid", async () => {
    const { instance } = await buildTestingModule(BoundarySearchService);
    const probesFrom = (from: Moment): number[] => {
      const probes: number[] = [];
      instance.find({
        direction: 1,
        from,
        isInside: (minute) => {
          probes.push(minute.valueOf());
          return true;
        },
        leapMinutes: () => 3000,
        limit: at(20_000),
        stepMinutes: 60,
      });
      return probes.filter((probe) => probe !== from.valueOf());
    };

    const probes = probesFrom(at(7));

    expect(probes.length).toBeGreaterThan(3);
    expect(probesFrom(at(431))).toStrictEqual(probes);
  });

  describe.each([
    { direction: 1, name: "forward" },
    { direction: -1, name: "backward" },
  ] as const)("walking $name", ({ direction }) => {
    it.each([
      { from: at(431), name: "a whole minute" },
      { from: at(431).add(39, "seconds"), name: "a minute with seconds" },
      {
        from: moment.utc("1905-03-01T23:50:39Z"),
        name: "a minute with seconds before 1970",
      },
    ])(
      "finds every change from $name, never passing the leap or one step",
      async ({ from }) => {
        const { instance } = await buildTestingModule(BoundarySearchService);

        for (let last = 1; last < 9000; last += 37) {
          const probes = [from.valueOf()];
          const minutesFrom = (minute: Moment): number =>
            (direction * (minute.valueOf() - from.valueOf())) / MINUTE;
          const bracket = instance.find({
            direction,
            from,
            isInside: (minute) => {
              const holds = minutesFrom(minute) <= last;
              if (holds) {
                probes.push(minute.valueOf());
              }
              return holds;
            },
            leapMinutes: (minute) => (last - minutesFrom(minute)) * 0.9,
            limit: from.clone().add(direction * 20_000, "minutes"),
            stepMinutes: 60,
          });

          expect(bracket && minutesFrom(bracket.inside)).toBe(last);
          expect(bracket && minutesFrom(bracket.outside)).toBe(last + 1);

          const [, ...reached] = probes;
          for (const [index, probe] of reached.entries()) {
            const before =
              (direction * ((probes[index] ?? 0) - from.valueOf())) / MINUTE;
            const after = (direction * (probe - from.valueOf())) / MINUTE;

            expect(after).toBeGreaterThan(before);
            expect(after - before).toBeLessThanOrEqual(
              Math.max(60, (last - before) * 0.9),
            );
          }
        }
      },
    );

    it("ends at a limit that does not share the walk's seconds", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);
      const from = at(0).add(39, "seconds");
      const limit = at(direction * 100);
      const bracket = instance.find({
        direction,
        from,
        isInside: (minute) => !minute.isSame(limit),
        limit,
        stepMinutes: 60,
      });

      expect(bracket?.outside.valueOf()).toBe(limit.valueOf());
    });
  });

  describe("leaping by body speed", () => {
    const DAY = 1440;
    const SPEED = 1.76;
    // 0.5° a day with a 4° swing every 20 days: top speed 0.5 + 4 * 2π / 20.
    const longitude = (minute: Moment): number => {
      const days = (minute.valueOf() - origin.valueOf()) / MINUTE / DAY;
      return 0.5 * days + 4 * Math.sin((2 * Math.PI * days) / 20);
    };
    const search = async (
      boundary: number,
      withLeap: boolean,
    ): Promise<{
      bracket: ReturnType<BoundarySearchService["find"]>;
      probes: number;
    }> => {
      const { instance } = await buildTestingModule(BoundarySearchService);
      let probes = 0;
      const bracket = instance.find({
        direction: 1,
        from: at(0),
        isInside: (minute) => {
          probes += 1;
          return longitude(minute) < boundary;
        },
        ...(withLeap
          ? {
              leapMinutes: (minute: Moment) =>
                instance.getLeapMinutes(boundary - longitude(minute), SPEED),
            }
          : {}),
        limit: at(400 * DAY),
        stepMinutes: 360,
      });
      return { bracket, probes };
    };

    it.each([30, 80, 150])(
      "finds the same edge minute as the fixed step for a boundary at %s°",
      async (boundary) => {
        const fixed = await search(boundary, false);
        const leaping = await search(boundary, true);

        expect(leaping.bracket?.inside.toISOString()).toBe(
          fixed.bracket?.inside.toISOString(),
        );
        expect(leaping.bracket?.outside.toISOString()).toBe(
          fixed.bracket?.outside.toISOString(),
        );
        expect(leaping.probes).toBeLessThan(fixed.probes);
      },
    );

    it("never skips an exit that lasts longer than a step, as in a station", async () => {
      // Out of the zone for two days around day 50, back in, out for good at 120.
      const inside = (minute: Moment): boolean => {
        const days = (minute.valueOf() - origin.valueOf()) / MINUTE / DAY;
        return !(days >= 50 && days < 52) && days < 120;
      };
      const { instance } = await buildTestingModule(BoundarySearchService);
      const bracket = instance.find({
        direction: 1,
        from: at(0),
        isInside: inside,
        // Speed 1°/day with the boundary always one degree away at worst.
        leapMinutes: () => instance.getLeapMinutes(0.01, 1),
        limit: at(400 * DAY),
        stepMinutes: 360,
      });

      expect(bracket?.inside.toISOString()).toBe(
        at(50 * DAY - 1).toISOString(),
      );
    });

    it("clips a fixed point's stay at the range limit in a handful of probes", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);
      let probes = 0;
      const bracket = instance.find({
        direction: 1,
        from: at(0),
        isInside: () => {
          probes += 1;
          return true;
        },
        leapMinutes: () => instance.getLeapMinutes(15, 0.001),
        limit: at(73_000 * DAY),
        stepMinutes: 1440,
      });

      expect(bracket).toBeUndefined();
      expect(probes).toBeLessThan(15);
    });
  });

  describe("findEdgeEvents", () => {
    const window = {
      end: moment.utc("2026-01-02T00:00:00Z"),
      start: moment.utc("2026-01-01T00:00:00Z"),
    };
    const flipBefore = moment.utc("2025-12-30T12:00:00Z").valueOf();
    const flipAfter = moment.utc("2026-01-03T06:30:00Z").valueOf();
    const stateAt = (minute: Moment): number =>
      Number(minute.valueOf() >= flipBefore) +
      Number(minute.valueOf() >= flipAfter);
    const flip = (minute: Moment): DetectedCalendarEvent => ({
      description: "flip",
      end: minute,
      start: minute,
      summary: "flip",
      tags: ["Flip"],
    });
    const detectAt = (minute: Moment): DetectedCalendarEvent[] =>
      [flipAfter, flipBefore].includes(minute.valueOf()) ? [flip(minute)] : [];

    it("finds the boundary each side of the window, to the minute", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);

      const events = instance.findEdgeEvents({
        detectAt,
        stateAt,
        stepMinutes: 360,
        window,
      });

      expect(events.map((event) => event.start.toISOString())).toStrictEqual([
        "2025-12-30T12:00:00.000Z",
        "2026-01-03T06:30:00.000Z",
      ]);
    });

    it("tries the minutes next to a bracket when the detector stamps a neighbor", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);

      const events = instance.findEdgeEvents({
        detectAt: (minute) =>
          [flipAfter - MINUTE, flipBefore - MINUTE].includes(minute.valueOf())
            ? [flip(minute)]
            : [],
        stateAt,
        stepMinutes: 360,
        window,
      });

      expect(events).toHaveLength(2);
    });

    it("returns nothing for a side where the state never changes", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);

      expect(
        instance.findEdgeEvents({
          detectAt,
          stateAt: () => 0,
          stepMinutes: 1_000_000,
          window,
        }),
      ).toStrictEqual([]);
    });

    it("skips a minute whose events are not the boundary sought", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);

      const events = instance.findEdgeEvents({
        detectAt,
        isBoundary: () => false,
        stateAt,
        stepMinutes: 360,
        window,
      });

      expect(events).toStrictEqual([]);
    });
  });

  describe("at the range's limits", () => {
    const first = moment.utc("1900-01-01T00:00:00Z");
    const last = moment.utc("2100-12-31T23:59:00Z");
    const firstWindow = {
      end: moment.utc("1900-01-01T01:00:00Z"),
      start: first,
    };
    const lastWindow = {
      end: last,
      start: moment.utc("2100-12-31T22:00:00Z"),
    };
    const flip = (minute: Moment): DetectedCalendarEvent => ({
      description: "flip",
      end: minute,
      start: minute,
      summary: "flip",
      tags: ["Flip"],
    });
    // Compared as numbers: a string handed to a moment is parsed again on
    // each of the hundreds of thousands of minutes the search walks.
    const flipsAt =
      (at_: string) =>
      (minute: Moment): DetectedCalendarEvent[] =>
        minute.valueOf() === Date.parse(at_) ? [flip(minute)] : [];

    it("knows the range's first and last minute", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);

      expect(instance.getLimit(-1, first).toISOString()).toBe(
        "1900-01-01T00:00:00.000Z",
      );
      expect(instance.getLimit(1, last).toISOString()).toBe(
        "2100-12-31T23:59:00.000Z",
      );
    });

    it("lets a window reaching past a limit keep its own edge", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);

      expect(
        instance.getLimit(-1, moment.utc("1899-12-31T14:00:00Z")).toISOString(),
      ).toBe("1899-12-31T14:00:00.000Z");
      expect(
        instance.getLimit(1, moment.utc("2101-01-01T04:59:00Z")).toISOString(),
      ).toBe("2101-01-01T04:59:00.000Z");
    });

    it("pulls an event past a limit back to it, and leaves one inside alone", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);
      const before = flip(moment.utc("1899-12-30T12:00:00Z"));
      const after = flip(moment.utc("2101-01-03T06:30:00Z"));
      const inside = flip(moment.utc("2026-01-03T06:30:00Z"));

      expect(instance.clip(before, firstWindow).start.toISOString()).toBe(
        "1900-01-01T00:00:00.000Z",
      );
      expect(instance.clip(before, firstWindow).end.toISOString()).toBe(
        "1900-01-01T00:00:00.000Z",
      );
      expect(instance.clip(after, lastWindow).start.toISOString()).toBe(
        "2100-12-31T23:59:00.000Z",
      );
      expect(instance.clip(inside, lastWindow)).toBe(inside);
    });

    it("walks past the first limit to name the boundary, then clips it to the limit", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);
      const flipBefore = "1899-12-30T12:00:00.000Z";
      // Ending just after the window spares a walk to the range's far limit.
      const isHeld = (minute: Moment): boolean =>
        minute.isBetween(flipBefore, "1900-02-01T00:00:00Z", "minute", "[)");

      const events = instance.findEdgeEvents({
        detectAt: flipsAt(flipBefore),
        stateAt: isHeld,
        stepMinutes: 360,
        window: firstWindow,
      });

      expect(events.map((event) => event.start.toISOString())).toStrictEqual([
        "1900-01-01T00:00:00.000Z",
      ]);
      expect(events[0]?.end.toISOString()).toBe("1900-01-01T00:00:00.000Z");
    });

    it("walks past the last limit to name the boundary, then clips it to the limit", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);
      const flipAfter = "2101-01-03T06:30:00.000Z";
      // Starting just before the window spares a walk to the range's far limit.
      const isHeld = (minute: Moment): boolean =>
        minute.isBetween("2100-12-01T00:00:00Z", flipAfter, "minute", "[)");

      const events = instance.findEdgeEvents({
        detectAt: flipsAt(flipAfter),
        stateAt: isHeld,
        stepMinutes: 360,
        window: lastWindow,
      });

      expect(events.map((event) => event.start.toISOString())).toStrictEqual([
        "2100-12-31T23:59:00.000Z",
      ]);
    });

    it("finds a boundary the range ends before, with the span still clipped", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);

      const bracket = instance.findBeyondLimit({
        direction: 1,
        from: last,
        isInside: (minute) => minute.isBefore("2101-02-01T00:00:00Z"),
        stepMinutes: 1440,
      });

      expect(bracket?.inside.toISOString()).toBe("2101-01-31T23:59:00.000Z");
    });

    it("gives up on a state that holds beyond the extension", async () => {
      const { instance } = await buildTestingModule(BoundarySearchService);

      expect(
        instance.findBeyondLimit({
          direction: 1,
          from: last,
          isInside: () => true,
          stepMinutes: 1440,
        }),
      ).toBeUndefined();
    });
  });

  describe("withEdgeEvents", () => {
    const subject = new BoundarySearchService();

    it("adds an edge event the sweep did not detect", () => {
      const edge = eventAt(-5, ["A"]);

      expect(subject.withEdgeEvents([eventAt(1, ["A"])], [edge])).toContain(
        edge,
      );
    });

    it("skips an edge event the sweep detected, whatever order its tags came in", () => {
      const events = [eventAt(0, ["A", "B"])];

      expect(
        subject.withEdgeEvents(events, [eventAt(0, ["B", "A"])]),
      ).toHaveLength(1);
    });

    it("counts a repeated edge event once", () => {
      expect(
        subject.withEdgeEvents([], [eventAt(3, ["A"]), eventAt(3, ["A"])]),
      ).toHaveLength(1);
    });
  });
});
