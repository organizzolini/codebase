import moment from "moment-timezone";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../../../boundary-search/boundary-search.service";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { AspectEdgesService } from "../aspect-edges/aspect-edges.service";

import { StelliumEdgesService } from "./stellium-edges.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../ephemeris/ephemeris.types";

const window = {
  end: moment.utc("2025-07-03T23:59:00Z"),
  start: moment.utc("2025-07-01T00:00:00Z"),
};

/** A stellium's boundary, as the replay of the simple aspects gives it. */
function boundary(
  phase: "Dissolving" | "Forming",
  iso: string,
  members = ["Haumea", "Vesta", "Lunar Apogee"],
): DetectedCalendarEvent {
  const minute = moment.utc(iso);

  return {
    description: `${members.join(", ")} stellium ${phase.toLowerCase()}`,
    end: minute,
    start: minute,
    summary: `${members.join(", ")} stellium`,
    tags: ["Compound Aspect", "Stellium", "3 Body", phase, ...members],
  };
}

/** Builds the service over a sky where each joiner is in orb of one member at a time. */
async function buildService(
  conjunctions: { from: string; pair: [Body, Body]; to: string }[] = [],
): Promise<StelliumEdgesService> {
  const { instance, module } = await buildTestingModule(StelliumEdgesService, {
    mocks: [AspectEdgesService],
    providers: [BoundarySearchService, EphemerisConstantsService],
  });
  const edges = vi.mocked(module.get(AspectEdgesService));
  edges.getRelativeSpeed.mockReturnValue(1);
  edges.getOrbMarginAt.mockImplementation(({ bodies }, minute) =>
    conjunctions.some(
      ({ from, pair, to }) =>
        pair.every((body) => bodies.includes(body)) &&
        minute.isBetween(from, to, undefined, "[]"),
    )
      ? 1
      : -0.01,
  );

  return instance;
}

/** The Moon's conjunctions with every member, the last leg setting the join. */
function moonJoins(
  from: string,
  to: string,
): { from: string; pair: [Body, Body]; to: string }[] {
  return [
    { from: "2025-06-01T00:00Z", pair: ["moon", "haumea"], to },
    { from, pair: ["moon", "vesta"], to: "2025-08-01T00:00Z" },
    { from, pair: ["moon", "lunar apogee"], to },
  ];
}

const minutes = (events: DetectedCalendarEvent[]): string[] =>
  events.map(
    (event) =>
      `${event.tags[3]} ${event.start.toISOString()} ${event.end.toISOString()}`,
  );

describe(StelliumEdgesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(StelliumEdgesService, {
      mocks: [
        AspectEdgesService,
        BoundarySearchService,
        EphemerisConstantsService,
      ],
    });

    expect(instance).toBeInstanceOf(StelliumEdgesService);
  });

  it("ends a stellium when a body joins it after the window", async () => {
    const service = await buildService(
      moonJoins("2025-07-04T10:58:00Z", "2025-07-05T04:00:00Z"),
    );

    expect(
      minutes(
        service.complete(
          [boundary("Dissolving", "2025-07-12T20:53:00Z")],
          window,
        ),
      ),
    ).toStrictEqual([
      "Dissolving 2025-07-04T10:58:00.000Z 2025-07-04T10:58:00.000Z",
    ]);
  });

  it("begins a stellium when a body last leaves it before the window", async () => {
    const service = await buildService(
      moonJoins("2025-06-28T10:58:00Z", "2025-06-29T04:00:00Z"),
    );

    expect(
      minutes(
        service.complete([boundary("Forming", "2025-06-10T17:21:00Z")], window),
      ),
    ).toStrictEqual([
      "Forming 2025-06-29T04:00:00.000Z 2025-06-29T04:00:00.000Z",
    ]);
  });

  it("keeps the replayed boundaries when no body joins in between", async () => {
    const service = await buildService(
      // The Moon reaches one member only, which joins nothing.
      moonJoins("2025-07-02T00:00:00Z", "2025-07-03T00:00:00Z").slice(0, 1),
    );
    const boundaries = [
      boundary("Forming", "2025-06-29T17:21:00Z"),
      boundary("Dissolving", "2025-07-05T20:53:00Z"),
    ];

    expect(service.complete(boundaries, window)).toStrictEqual(boundaries);
  });

  it("drops the boundaries of stelliums wholly outside the window", async () => {
    const service = await buildService();

    expect(
      service.complete(
        [
          boundary("Forming", "2025-06-20T00:00:00Z"),
          boundary("Dissolving", "2025-06-21T00:00:00Z"),
          boundary("Forming", "2025-07-10T00:00:00Z"),
          boundary("Dissolving", "2025-07-11T00:00:00Z"),
        ],
        window,
      ),
    ).toStrictEqual([]);
  });

  it("completes each stellium apart from the others", async () => {
    const service = await buildService();
    const boundaries = [
      boundary("Forming", "2025-06-30T00:00:00Z"),
      boundary("Forming", "2025-06-29T00:00:00Z", ["Sun", "Mars", "Venus"]),
    ];

    expect(service.complete(boundaries, window)).toStrictEqual(boundaries);
  });

  it("leaves boundaries on the window's edges and other compounds alone", async () => {
    const service = await buildService();
    const boundaries = [
      {
        ...boundary("Forming", "2025-06-20T00:00:00Z"),
        tags: ["Compound Aspect", "Yod", "Forming"],
      },
      boundary("Forming", window.start.toISOString()),
      boundary("Dissolving", window.end.toISOString()),
    ];

    expect(service.complete(boundaries, window)).toStrictEqual(boundaries);
  });
});
