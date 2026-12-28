import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { AspectCalculationSupportService } from "../../../aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { CompoundShapesService } from "../compound-shapes/compound-shapes.service";

import { TripleAspectsComposerService } from "./modules/triple-aspects-composer/triple-aspects-composer.service";
import { TripleAspectsDetectorService } from "./modules/triple-aspects-detector/triple-aspects-detector.service";
import { TripleAspectsService } from "./triple-aspects.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { AspectBodies, AspectPhase } from "../../../../aspects.types";

/** Builds a Lunar Apogee–Moon–Venus T-square boundary event, Venus focal. */
function buildTSquareBoundary(
  phase: AspectPhase,
  isoMinute: string,
): DetectedCalendarEvent {
  const minute = moment.utc(isoMinute);
  return {
    description: `Lunar Apogee, Moon, Venus t-square ${phase} (Venus focal)`,
    end: minute,
    start: minute,
    summary: `⊤🌚-🌙-♀️ Lunar Apogee, Moon, Venus t-square ${phase} (Venus focal)`,
    tags: [
      "Astronomy",
      "Astrology",
      "Compound Aspect",
      "Triple Aspect",
      "T Square",
      phase === "forming" ? "Forming" : "Dissolving",
      "Lunar Apogee",
      "Moon",
      "Venus",
      "Venus Focal",
    ],
  };
}

describe(TripleAspectsService, () => {
  let service: TripleAspectsService;

  const testingModuleOptions = {
    providers: [
      EphemerisConstantsService,
      AspectGraphService,
      AspectCalculationSupportService,
      CompoundShapesService,
      ProgressiveUtilitiesService,
      TripleAspectsComposerService,
      TripleAspectsDetectorService,
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      TripleAspectsService,
      testingModuleOptions,
    );
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      TripleAspectsService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(TripleAspectsService);
  });

  describe("detect", () => {
    it("returns no events when both snapshots are empty", () => {
      const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");
      const events = service.detect({
        currentAspectBodies: [],
        minute: currentMinute,
        previousAspectBodies: [],
      });

      expect(events).toHaveLength(0);
    });

    it("detects at least one triple-aspect event when a valid pattern forms", () => {
      const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");
      const currentAspectBodies: AspectBodies[] = [
        { aspect: "opposite", bodies: ["sun", "moon"] },
        { aspect: "square", bodies: ["sun", "mars"] },
        { aspect: "square", bodies: ["moon", "mars"] },
      ];

      const events = service.detect({
        currentAspectBodies,
        minute: currentMinute,
        previousAspectBodies: [],
      });

      expect(events.length).toBeGreaterThanOrEqual(1);
      expect(events[0]?.tags).toContain("Triple Aspect");
    });

    it("emits a T-square once when its legs are in both snapshots", () => {
      const minute = moment.utc("2026-02-20T08:00:00.000Z");
      const previousAspectBodies: AspectBodies[] = [
        { aspect: "opposite", bodies: ["moon", "lunar apogee"] },
        { aspect: "square", bodies: ["venus", "lunar apogee"] },
      ];
      const currentAspectBodies: AspectBodies[] = [
        ...previousAspectBodies,
        { aspect: "square", bodies: ["moon", "venus"] },
      ];

      const events = service.detect({
        currentAspectBodies,
        minute,
        previousAspectBodies,
      });

      expect(events.map((event) => event.description)).toStrictEqual([
        "Lunar Apogee, Moon, Venus t-square forming (Venus focal)",
      ]);
    });

    it("stamps a T-square dissolving at the minute its leg leaves orb", () => {
      const minute = moment.utc("2026-02-21T02:30:00.000Z");
      const currentAspectBodies: AspectBodies[] = [
        { aspect: "opposite", bodies: ["moon", "lunar apogee"] },
        { aspect: "square", bodies: ["venus", "lunar apogee"] },
      ];
      const previousAspectBodies: AspectBodies[] = [
        ...currentAspectBodies,
        { aspect: "square", bodies: ["moon", "venus"] },
      ];

      const events = service.detect({
        currentAspectBodies,
        minute,
        previousAspectBodies,
      });

      expect(
        events.map((event) => [event.description, event.start.toISOString()]),
      ).toStrictEqual([
        [
          "Lunar Apogee, Moon, Venus t-square dissolving (Venus focal)",
          "2026-02-21T02:30:00.000Z",
        ],
      ]);
    });

    it("discovers a grand trine once with the same title in any edge order", () => {
      const minute = moment.utc("2026-02-20T08:00:00.000Z");
      const trines: AspectBodies[] = [
        { aspect: "trine", bodies: ["sun", "mars"] },
        { aspect: "trine", bodies: ["mars", "jupiter"] },
        { aspect: "trine", bodies: ["sun", "jupiter"] },
      ];
      const reordered: AspectBodies[] = trines
        .toReversed()
        .map(({ aspect, bodies: [first, second] }) => ({
          aspect,
          bodies: [second, first],
        }));

      const summaries = [trines, reordered].map((edges) =>
        service
          .detect({
            currentAspectBodies: edges,
            minute,
            previousAspectBodies: edges.slice(1),
          })
          .map((event) => event.summary),
      );

      expect(summaries[0]).toHaveLength(1);
      expect(summaries[1]).toStrictEqual(summaries[0]);
    });
  });

  describe("detectProgressive", () => {
    it("creates progressive event from matching forming and dissolving pair", () => {
      const formingEvent: DetectedCalendarEvent = {
        description: "Mars, Moon, Sun t-square forming (Mars focal)",
        end: moment.utc("2024-03-21T10:00:00.000Z"),
        start: moment.utc("2024-03-21T10:00:00.000Z"),
        summary: "T-Square forming",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Triple Aspect",
          "T Square",
          "Forming",
          "Sun",
          "Moon",
          "Mars",
          "Mars Focal",
        ],
      };

      const dissolvingEvent: DetectedCalendarEvent = {
        description: "Mars, Moon, Sun t-square dissolving (Mars focal)",
        end: moment.utc("2024-03-21T14:00:00.000Z"),
        start: moment.utc("2024-03-21T14:00:00.000Z"),
        summary: "T-Square dissolving",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Triple Aspect",
          "T Square",
          "Dissolving",
          "Sun",
          "Moon",
          "Mars",
          "Mars Focal",
        ],
      };

      const progressiveEvents = service.detectProgressive([
        formingEvent,
        dissolvingEvent,
      ]);

      expect(progressiveEvents).toHaveLength(1);
      expect(progressiveEvents[0]?.description).toContain("t-square");
      expect(progressiveEvents[0]?.tags).toContain("Triple Aspect");
    });

    it("pairs two occurrences of one T-square into two spans despite duplicate boundaries", () => {
      const boundaries = [
        ["forming", "2026-02-20T08:00:00.000Z"],
        ["dissolving", "2026-02-21T02:30:00.000Z"],
        ["forming", "2026-03-19T21:15:00.000Z"],
        ["dissolving", "2026-03-20T14:45:00.000Z"],
      ] as const;
      const events = boundaries.flatMap(([phase, isoMinute]) => [
        buildTSquareBoundary(phase, isoMinute),
        buildTSquareBoundary(phase, isoMinute),
      ]);

      const spans = service
        .detectProgressive(events)
        .map((span) => [span.start.toISOString(), span.end.toISOString()]);

      expect(spans).toStrictEqual([
        ["2026-02-20T08:00:00.000Z", "2026-02-21T02:30:00.000Z"],
        ["2026-03-19T21:15:00.000Z", "2026-03-20T14:45:00.000Z"],
      ]);
    });

    it("skips events without a progressive group key", () => {
      const events = service.detectProgressive([
        {
          description: "Invalid triple aspect",
          end: moment.utc("2024-03-21T12:00:00.000Z"),
          start: moment.utc("2024-03-21T12:00:00.000Z"),
          summary: "Invalid triple aspect",
          tags: ["Astronomy", "Astrology", "Triple Aspect", "Forming"],
        },
      ]);

      expect(events).toStrictEqual([]);
    });
  });

  describe("compatibility static wrappers", () => {
    it("findBodiesWithAspectTo delegates and returns connected bodies", () => {
      const edges: AspectBodies[] = [
        { aspect: "trine", bodies: ["sun", "mars"] },
        { aspect: "trine", bodies: ["jupiter", "sun"] },
      ];

      const bodies = TripleAspectsService.findBodiesWithAspectTo(
        "sun",
        "trine",
        edges,
      );

      expect(bodies).toContain("mars");
      expect(bodies).toContain("jupiter");
    });

    it("haveAspect delegates and resolves both body orders", () => {
      const edges: AspectBodies[] = [
        { aspect: "conjunct", bodies: ["sun", "moon"] },
      ];

      expect(
        TripleAspectsService.haveAspect({
          aspectType: "conjunct",
          body1: "sun",
          body2: "moon",
          edges,
        }),
      ).toBe(true);
      expect(
        TripleAspectsService.haveAspect({
          aspectType: "conjunct",
          body1: "moon",
          body2: "sun",
          edges,
        }),
      ).toBe(true);
    });
  });

  describe("hammer", () => {
    const formingMinute = moment.utc("2026-10-20T12:00:00.000Z");
    const dissolvingMinute = moment.utc("2026-10-20T18:00:00.000Z");
    /** Sun square Moon, both sesquiquadrate Mars, the focal body. */
    const hammerEdges: AspectBodies[] = [
      { aspect: "square", bodies: ["sun", "moon"] },
      { aspect: "sesquiquadrate", bodies: ["moon", "mars"] },
      { aspect: "sesquiquadrate", bodies: ["mars", "sun"] },
    ];

    it("emits a forming hammer with Mars focal when its last leg arrives", () => {
      const events = service.detect({
        currentAspectBodies: hammerEdges,
        minute: formingMinute,
        previousAspectBodies: hammerEdges.slice(1),
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe(
        "Mars, Moon, Sun hammer forming (Mars focal)",
      );
      expect(events[0]?.summary).toMatch(/^🔨/u);
      expect(events[0]?.tags).toStrictEqual(
        expect.arrayContaining([
          "Triple Aspect",
          "Hammer",
          "Forming",
          "Mars Focal",
        ]),
      );
    });

    it("pairs a hammer's forming and dissolving boundaries into one span", () => {
      const [forming] = service.detect({
        currentAspectBodies: hammerEdges,
        minute: formingMinute,
        previousAspectBodies: hammerEdges.slice(1),
      });
      const [dissolving] = service.detect({
        currentAspectBodies: hammerEdges.slice(1),
        minute: dissolvingMinute,
        previousAspectBodies: hammerEdges,
      });
      const spans = service.detectProgressive(
        [forming, dissolving].filter((event) => event !== undefined),
      );

      expect(spans).toHaveLength(1);
      expect(spans[0]?.start).toStrictEqual(formingMinute);
      expect(spans[0]?.end).toStrictEqual(dissolvingMinute);
      expect(spans[0]?.tags).toContain("Hammer");
      expect(spans[0]?.tags).toContain("Mars Focal");
    });
  });
});
