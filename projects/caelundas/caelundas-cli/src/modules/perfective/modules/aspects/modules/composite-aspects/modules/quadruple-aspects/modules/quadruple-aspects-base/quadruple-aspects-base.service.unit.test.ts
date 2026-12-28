import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { AspectEventFormattingService } from "../../../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { AspectGraphService } from "../../../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";

import { QuadrupleAspectsBaseService } from "./quadruple-aspects-base.service";

import type { DetectedCalendarEvent } from "../../../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../../../aspects.types";

describe(QuadrupleAspectsBaseService, () => {
  let service: QuadrupleAspectsBaseService;

  const testingModuleOptions = {
    providers: [
      EphemerisConstantsService,
      AspectGraphService,
      AspectEventFormattingService,
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      QuadrupleAspectsBaseService,
      testingModuleOptions,
    );

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      QuadrupleAspectsBaseService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(QuadrupleAspectsBaseService);
  });

  it("returns false when opposite body is missing while verifying grand-cross squares", () => {
    const result = service.verifyGrandCrossSquares(
      ["sun", "moon", "mars"],
      new Map<Body, Body>([
        ["moon", "sun"],
        ["sun", "moon"],
      ]),
      [
        { aspect: "square", bodies: ["sun", "mars"] },
        { aspect: "square", bodies: ["moon", "mars"] },
      ],
    );

    expect(result).toBe(false);
  });

  it("returns false when opposite body map contains a null value", () => {
    const oppositeBodyMap = new Map<Body, Body>([
      ["mars", null as unknown as Body],
      ["moon", "sun"],
      ["sun", "moon"],
    ]);

    const result = service.verifyGrandCrossSquares(
      ["sun", "moon", "mars", "jupiter"],
      oppositeBodyMap,
      [],
    );

    expect(result).toBe(false);
  });

  it("returns false when one required square aspect is missing", () => {
    const bodyList = ["sun", "moon", "mars", "jupiter"] as const;
    const oppositeBodyMap = new Map<Body, Body>([
      ["jupiter", "mars"],
      ["mars", "jupiter"],
      ["moon", "sun"],
      ["sun", "moon"],
    ]);
    const squareEdges: AspectBodies[] = [
      { aspect: "square", bodies: ["sun", "mars"] },
      { aspect: "square", bodies: ["moon", "jupiter"] },
    ];

    const result = service.verifyGrandCrossSquares(
      [...bodyList],
      oppositeBodyMap,
      squareEdges,
    );

    expect(result).toBe(false);
  });

  it("returns true when all grand-cross square requirements are present", () => {
    const result = service.verifyGrandCrossSquares(
      ["sun", "moon", "mars", "jupiter"],
      new Map<Body, Body>([
        ["jupiter", "mars"],
        ["mars", "jupiter"],
        ["moon", "sun"],
        ["sun", "moon"],
      ]),
      [
        { aspect: "square", bodies: ["sun", "mars"] },
        { aspect: "square", bodies: ["sun", "jupiter"] },
        { aspect: "square", bodies: ["moon", "mars"] },
        { aspect: "square", bodies: ["moon", "jupiter"] },
      ],
    );

    expect(result).toBe(true);
  });

  it("returns true for an empty body list", () => {
    const result = service.verifyGrandCrossSquares(
      [],
      new Map<Body, Body>(),
      [],
    );

    expect(result).toBe(true);
  });

  it("builds progressive events by stripping phase markers and emojis", () => {
    const formingEvent: DetectedCalendarEvent = {
      description: "Mars, Moon, Sun, Venus grand cross forming (Mars focal)",
      end: moment.utc("2024-03-21T10:00:00.000Z"),
      start: moment.utc("2024-03-21T10:00:00.000Z"),
      summary: "⊞☉☽♂♀ Mars, Moon, Sun, Venus grand cross forming",
      tags: ["Quadruple Aspect", "Grand Cross", "Forming", "Sun"],
    };
    const dissolvingEvent: DetectedCalendarEvent = {
      description: "Mars, Moon, Sun, Venus grand cross dissolving (Mars focal)",
      end: moment.utc("2024-03-21T14:00:00.000Z"),
      start: moment.utc("2024-03-21T14:00:00.000Z"),
      summary: "⊞☉☽♂♀ Mars, Moon, Sun, Venus grand cross dissolving",
      tags: ["Quadruple Aspect", "Grand Cross", "Dissolving", "Sun"],
    };

    const progressiveEvent = service.buildProgressiveEvent(
      formingEvent,
      dissolvingEvent,
    );

    expect(progressiveEvent.tags).not.toContain("Forming");
    expect(progressiveEvent.description).toBe(
      "Mars, Moon, Sun, Venus grand cross",
    );
    expect(progressiveEvent.summary).toBe(
      "⊞☉☽♂♀ Mars, Moon, Sun, Venus grand cross",
    );
  });

  it("builds quadruple-aspect descriptions with and without focal body", () => {
    expect(
      service.buildQuadrupleAspectDescription({
        bodiesSorted: ["Mars", "Moon", "Sun", "Venus"],
        phase: "forming",
        quadrupleAspect: "grand cross",
      }),
    ).toBe("Mars, Moon, Sun, Venus grand cross forming");

    expect(
      service.buildQuadrupleAspectDescription({
        bodiesSorted: ["Mars", "Moon", "Sun", "Venus"],
        focalOrApexBody: "venus",
        phase: "dissolving",
        quadrupleAspect: "kite",
      }),
    ).toBe("Mars, Moon, Sun, Venus kite dissolving (Venus focal)");
  });

  it("builds no shape event from a boundary short of four bodies", () => {
    expect(
      service.buildShapeEvents({
        bodies: ["sun", "moon", "mars"],
        name: "cradle",
        phase: "forming",
        timestamp: moment.utc("2026-02-22T22:25:00Z"),
      }),
    ).toStrictEqual([]);
  });
});
