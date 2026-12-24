import { createMock } from "@golevelup/ts-vitest";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../boundary-search/boundary-search.service";
import { SweepScheduleService } from "../../../boundary-search/modules/sweep-schedule/sweep-schedule.service";
import { EphemerisModule } from "../../../ephemeris/ephemeris.module";
import { EphemerisConstantsService } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { MathService } from "../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../progressive-utilities/progressive-utilities.service";

import {
  COMPOSITE_ASPECT_DETECTORS_TOKEN,
  COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
  PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
  SIMPLE_ASPECT_DETECTORS_TOKEN,
} from "./aspects.constants";
import { AspectsService } from "./aspects.service";
import { AspectEdgesService } from "./modules/aspect-edges/aspect-edges.service";
import { AspectScheduleService } from "./modules/aspect-schedule/aspect-schedule.service";
import { AspectsUtilitiesService } from "./modules/aspects-utilities/aspects-utilities.service";
import { AspectEphemerisService } from "./modules/aspects-utilities/modules/aspect-ephemeris/aspect-ephemeris.service";
import { AspectEventFormattingService } from "./modules/aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { AspectGraphService } from "./modules/aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { AspectPhaseEmojiService } from "./modules/aspects-utilities/modules/aspect-phase-emoji/aspect-phase-emoji.service";
import { CompoundPhaseService } from "./modules/aspects-utilities/modules/compound-phase/compound-phase.service";
import { ProgressiveAspectService } from "./modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service";
import { ProgressiveCompoundEventService } from "./modules/aspects-utilities/modules/progressive-compound-event/progressive-compound-event.service";
import { CompositeAspectsService } from "./modules/composite-aspects/composite-aspects.service";
import { CompoundShapesService } from "./modules/composite-aspects/modules/compound-shapes/compound-shapes.service";
import { QuadrupleAspectsBaseService } from "./modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service";
import { QuadrupleAspectsComposerService } from "./modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service";
import { QuadrupleAspectsService } from "./modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service";
import { QuintupleAspectsComposerService } from "./modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service";
import { QuintupleAspectsService } from "./modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects.service";
import { SextupleAspectsComposerService } from "./modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service";
import { SextupleAspectsService } from "./modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service";
import { StelliumService } from "./modules/composite-aspects/modules/stellium/stellium.service";
import { TripleAspectsComposerService } from "./modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service";
import { TripleAspectsDetectorService } from "./modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service";
import { TripleAspectsService } from "./modules/composite-aspects/modules/triple-aspects/triple-aspects.service";
import { MajorAspectsService } from "./modules/major-aspects/major-aspects.service";
import { MajorAspectEventService } from "./modules/major-aspects/modules/major-aspect-event/major-aspect-event.service";
import { MajorAspectProgressiveService } from "./modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service";
import { MinorAspectsService } from "./modules/minor-aspects/minor-aspects.service";
import { MinorAspectsComposerService } from "./modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service";
import { MinorAspectsEventService } from "./modules/minor-aspects/modules/minor-aspects-event/minor-aspects-event.service";
import { MinorAspectsProgressiveService } from "./modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service";
import { SpecialtyAspectsComposerService } from "./modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service";
import { SpecialtyAspectsEventService } from "./modules/specialty-aspects/modules/specialty-aspects-event/specialty-aspects-event.service";
import { SpecialtyAspectsProgressiveService } from "./modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service";
import { SpecialtyAspectsService } from "./modules/specialty-aspects/specialty-aspects.service";

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
} from "../../../ephemeris/ephemeris.types";
import type {
  AspectBodies,
  CompositeAspectDetector,
  ProgressiveAspectDetector,
  SimpleAspectDetector,
} from "./aspects.types";

const oneDuePair = createMock<AspectScheduleService>({
  listDuePairs: () => [["sun", "moon"]],
});

describe(AspectsService, () => {
  let service: AspectsService;

  const testingModuleOptions = {
    imports: [EphemerisModule],
    providers: [
      AspectEdgesService,
      AspectScheduleService,
      AspectsUtilitiesService,
      CompositeAspectsService,
      CompoundShapesService,
      EphemerisConstantsService,
      BoundarySearchService,
      AspectEphemerisService,
      AspectEventFormattingService,
      AspectGraphService,
      AspectPhaseEmojiService,
      CompoundPhaseService,
      MajorAspectsService,
      MajorAspectEventService,
      MajorAspectProgressiveService,
      MathService,
      MinorAspectsService,
      MinorAspectsComposerService,
      MinorAspectsEventService,
      MinorAspectsProgressiveService,
      ProgressiveCompoundEventService,
      ProgressiveAspectService,
      ProgressiveUtilitiesService,
      QuadrupleAspectsService,
      QuadrupleAspectsBaseService,
      QuadrupleAspectsComposerService,
      QuintupleAspectsService,
      QuintupleAspectsComposerService,
      SextupleAspectsService,
      SextupleAspectsComposerService,
      SpecialtyAspectsService,
      SpecialtyAspectsComposerService,
      SpecialtyAspectsEventService,
      SpecialtyAspectsProgressiveService,
      StelliumService,
      SweepScheduleService,
      TripleAspectsService,
      TripleAspectsComposerService,
      TripleAspectsDetectorService,
      {
        inject: [
          MajorAspectsService,
          MinorAspectsService,
          SpecialtyAspectsService,
        ],
        provide: SIMPLE_ASPECT_DETECTORS_TOKEN,
        useFactory: (
          majorAspectsService: MajorAspectsService,
          minorAspectsService: MinorAspectsService,
          specialtyAspectsService: SpecialtyAspectsService,
        ) => [
          majorAspectsService,
          minorAspectsService,
          specialtyAspectsService,
        ],
      },
      {
        inject: [
          TripleAspectsService,
          QuadrupleAspectsService,
          QuintupleAspectsService,
          SextupleAspectsService,
          StelliumService,
        ],
        provide: COMPOSITE_ASPECT_DETECTORS_TOKEN,
        useFactory: (
          tripleAspectsService: TripleAspectsService,
          quadrupleAspectsService: QuadrupleAspectsService,
          quintupleAspectsService: QuintupleAspectsService,
          sextupleAspectsService: SextupleAspectsService,
          stelliumService: StelliumService,
        ) => [
          tripleAspectsService,
          quadrupleAspectsService,
          quintupleAspectsService,
          sextupleAspectsService,
          stelliumService,
        ],
      },
      {
        inject: [
          MajorAspectsService,
          MinorAspectsService,
          SpecialtyAspectsService,
        ],
        provide: PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
        useFactory: (
          majorAspectsService: MajorAspectsService,
          minorAspectsService: MinorAspectsService,
          specialtyAspectsService: SpecialtyAspectsService,
        ) => [
          majorAspectsService,
          minorAspectsService,
          specialtyAspectsService,
        ],
      },
      {
        inject: [
          TripleAspectsService,
          QuadrupleAspectsService,
          QuintupleAspectsService,
          SextupleAspectsService,
          StelliumService,
        ],
        provide: COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
        useFactory: (
          tripleAspectsService: TripleAspectsService,
          quadrupleAspectsService: QuadrupleAspectsService,
          quintupleAspectsService: QuintupleAspectsService,
          sextupleAspectsService: SextupleAspectsService,
          stelliumService: StelliumService,
        ) => [
          tripleAspectsService,
          quadrupleAspectsService,
          quintupleAspectsService,
          sextupleAspectsService,
          stelliumService,
        ],
      },
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      AspectsService,
      testingModuleOptions,
    );

    service = instance;
  });

  describe("computeAspectBodies", () => {
    const timestamp = moment.utc("2026-01-21T12:00:00Z");

    function createAspectEvent(args: {
      aspectType: string;
      body1: string;
      body2: string;
      phase: "Dissolving" | "Forming" | "Perfective";
    }): DetectedCalendarEvent {
      return {
        description: "",
        end: timestamp,
        start: timestamp,
        summary: `${args.body1} ${args.phase.toLowerCase()} ${args.aspectType} ${args.body2}`,
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Major Aspect",
          args.body1,
          args.body2,
          args.aspectType,
          args.phase,
        ],
      };
    }

    it("returns empty array when given no previous state and no events", () => {
      expect(service.computeAspectBodies([], [])).toStrictEqual([]);
    });

    it("adds an aspect on forming and ignores perfective", () => {
      const result = service.computeAspectBodies(
        [],
        [
          createAspectEvent({
            aspectType: "Conjunct",
            body1: "Sun",
            body2: "Moon",
            phase: "Forming",
          }),
          createAspectEvent({
            aspectType: "Conjunct",
            body1: "Sun",
            body2: "Moon",
            phase: "Perfective",
          }),
        ],
      );

      expect(result).toStrictEqual([
        {
          aspect: "conjunct",
          bodies: ["sun", "moon"],
        },
      ]);
    });

    it("removes an aspect on dissolving", () => {
      const afterForming = service.computeAspectBodies(
        [],
        [
          createAspectEvent({
            aspectType: "Conjunct",
            body1: "Sun",
            body2: "Moon",
            phase: "Forming",
          }),
        ],
      );

      const result = service.computeAspectBodies(afterForming, [
        createAspectEvent({
          aspectType: "Conjunct",
          body1: "Sun",
          body2: "Moon",
          phase: "Dissolving",
        }),
      ]);

      expect(result).toStrictEqual([]);
    });

    it("uses canonical key regardless of body order", () => {
      const afterForming = service.computeAspectBodies(
        [],
        [
          createAspectEvent({
            aspectType: "Conjunct",
            body1: "Moon",
            body2: "Sun",
            phase: "Forming",
          }),
        ],
      );

      const result = service.computeAspectBodies(afterForming, [
        createAspectEvent({
          aspectType: "Conjunct",
          body1: "Sun",
          body2: "Moon",
          phase: "Dissolving",
        }),
      ]);

      expect(result).toStrictEqual([]);
    });

    it("tracks different aspect types for the same pair", () => {
      const result = service.computeAspectBodies(
        [],
        [
          createAspectEvent({
            aspectType: "Conjunct",
            body1: "Sun",
            body2: "Moon",
            phase: "Forming",
          }),
          createAspectEvent({
            aspectType: "Sextile",
            body1: "Sun",
            body2: "Moon",
            phase: "Forming",
          }),
        ],
      );

      expect(result).toHaveLength(2);
      expect(result).toStrictEqual(
        expect.arrayContaining([
          { aspect: "conjunct", bodies: ["sun", "moon"] },
          { aspect: "sextile", bodies: ["sun", "moon"] },
        ]),
      );
    });

    it("skips non-simple-aspect events", () => {
      const result = service.computeAspectBodies(
        [],
        [
          {
            description: "",
            end: timestamp,
            start: timestamp,
            summary: "Moon enters Aries",
            tags: ["Astronomy", "Ingress", "Moon", "Aries"],
          },
        ],
      );

      expect(result).toStrictEqual([]);
    });

    it("skips simple-aspect events without forming or dissolving phase", () => {
      const result = service.computeAspectBodies(
        [],
        [
          {
            description: "",
            end: timestamp,
            start: timestamp,
            summary: "Sun conjunct Moon",
            tags: [
              "Astronomy",
              "Astrology",
              "Simple Aspect",
              "Major Aspect",
              "Sun",
              "Moon",
              "Conjunct",
            ],
          },
        ],
      );

      expect(result).toStrictEqual([]);
    });

    it("skips simple-aspect events with invalid aspect names", () => {
      const result = service.computeAspectBodies(
        [],
        [
          {
            description: "",
            end: timestamp,
            start: timestamp,
            summary: "Invalid",
            tags: [
              "Astronomy",
              "Astrology",
              "Simple Aspect",
              "Major Aspect",
              "Sun",
              "Moon",
              "NotAnAspect",
              "Forming",
            ],
          },
        ],
      );

      expect(result).toStrictEqual([]);
    });

    it("skips simple-aspect events that do not include exactly two bodies", () => {
      const result = service.computeAspectBodies(
        [],
        [
          {
            description: "",
            end: timestamp,
            start: timestamp,
            summary: "Invalid body count",
            tags: [
              "Astronomy",
              "Astrology",
              "Simple Aspect",
              "Major Aspect",
              "Sun",
              "Conjunct",
              "Forming",
            ],
          },
        ],
      );

      expect(result).toStrictEqual([]);
    });

    it("does not duplicate an already-active forming aspect", () => {
      const result = service.computeAspectBodies(
        [{ aspect: "conjunct", bodies: ["sun", "moon"] }],
        [
          createAspectEvent({
            aspectType: "Conjunct",
            body1: "Sun",
            body2: "Moon",
            phase: "Forming",
          }),
        ],
      );

      expect(result).toStrictEqual([
        { aspect: "conjunct", bodies: ["sun", "moon"] },
      ]);
    });

    it("does not mutate the previous state array", () => {
      const afterForming = service.computeAspectBodies(
        [],
        [
          createAspectEvent({
            aspectType: "Conjunct",
            body1: "Sun",
            body2: "Moon",
            phase: "Forming",
          }),
        ],
      );

      service.computeAspectBodies(afterForming, [
        createAspectEvent({
          aspectType: "Conjunct",
          body1: "Sun",
          body2: "Moon",
          phase: "Dissolving",
        }),
      ]);

      expect(afterForming).toHaveLength(1);
    });

    it.each([
      ["Mars", "Mars North Node", ["mars", "mars north node"]],
      ["Sun", "Earth Perihelion", ["sun", "earth perihelion"]],
      ["Galactic Center", "Sun", ["galactic center", "sun"]],
    ])("parses the multi-word point tag %s with %s", (body1, body2, bodies) => {
      const result = service.computeAspectBodies(
        [],
        [
          createAspectEvent({
            aspectType: "Conjunct",
            body1,
            body2,
            phase: "Forming",
          }),
        ],
      );

      expect(result).toStrictEqual([{ aspect: "conjunct", bodies }]);
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AspectsService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(AspectsService);
  });

  describe("detect", () => {
    it("emits a compound aspect once when detectors repeat it", () => {
      const minute = moment.utc("2026-10-20T12:00:00Z");
      const kite = (order: string[]): DetectedCalendarEvent => ({
        description: "Jupiter, Mars, Moon, Venus kite forming (Venus focal)",
        end: minute,
        start: minute,
        summary: ` 🪁 ${order.join("-")} kite forming`,
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Quadruple Aspect",
          "Kite",
          "Forming",
          ...order,
          "Venus Focal",
        ],
      });
      const repeatingDetector = {
        detect: vi
          .fn<CompositeAspectDetector["detect"]>()
          .mockReturnValue([
            kite(["Moon", "Mars", "Jupiter", "Venus"]),
            kite(["Moon", "Jupiter", "Mars", "Venus"]),
          ]),
      };
      // A compound only changes with a leg, so one forms this minute.
      const forming: DetectedCalendarEvent = {
        description: "Moon forming conjunct Sun",
        end: minute,
        start: minute,
        summary: "Moon conjunct Sun",
        tags: ["Simple Aspect", "Moon", "Sun", "Conjunct", "Forming"],
      };
      const delegatedService = new AspectsService(
        [{ detect: () => [forming], detectActive: () => [] }],
        new CompositeAspectsService([repeatingDetector, repeatingDetector], []),
        [],
        createMock<AspectEdgesService>(),
        new LoggerService(),
        new AspectsUtilitiesService(new MathService()),
        oneDuePair,
      );

      const { events } = delegatedService.detect({
        coordinateEphemerisByBody: {},
        minute,
        previousAspectBodies: [],
      });

      expect(events).toStrictEqual([
        forming,
        kite(["Moon", "Mars", "Jupiter", "Venus"]),
      ]);
    });

    it("keeps the registry and looks for no compound when no aspect changes", () => {
      const compositeDetector = {
        detect: vi.fn<CompositeAspectDetector["detect"]>(),
      };
      const quietService = new AspectsService(
        [{ detect: () => [], detectActive: () => [] }],
        new CompositeAspectsService([compositeDetector], []),
        [],
        createMock<AspectEdgesService>(),
        new LoggerService(),
        new AspectsUtilitiesService(new MathService()),
        oneDuePair,
      );
      const previousAspectBodies: AspectBodies[] = [
        { aspect: "conjunct", bodies: ["sun", "moon"] },
      ];

      const result = quietService.detect({
        coordinateEphemerisByBody: {},
        minute: moment.utc("2026-10-20T12:00:00Z"),
        previousAspectBodies,
      });

      expect(result.aspectBodies).toBe(previousAspectBodies);
      expect(result.events).toStrictEqual([]);
      expect(compositeDetector.detect).not.toHaveBeenCalled();
    });

    it("combines detector outputs and progressive events", () => {
      const minute = moment.utc("2026-01-21T12:00:00Z");
      const simpleEvent = {
        description: "Sun forming conjunct Moon",
        end: minute,
        start: minute,
        summary: "Sun forming conjunct Moon",
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Major Aspect",
          "Sun",
          "Moon",
          "Conjunct",
          "Forming",
        ],
      } satisfies DetectedCalendarEvent;
      const compositeEvent = {
        description: "Composite",
        end: minute,
        start: minute,
        summary: "Composite",
        tags: ["Astronomy", "Astrology", "Composite"],
      } satisfies DetectedCalendarEvent;
      const simpleProgressiveEvent = {
        description: "Simple Progressive",
        end: minute,
        start: minute,
        summary: "Simple Progressive",
        tags: ["Astronomy", "Astrology", "Simple Aspect", "Progressive"],
      } satisfies DetectedCalendarEvent;
      const compositeProgressiveEvent = {
        description: "Composite Progressive",
        end: minute,
        start: minute,
        summary: "Composite Progressive",
        tags: ["Astronomy", "Astrology", "Compound Aspect", "Progressive"],
      } satisfies DetectedCalendarEvent;

      const mockSimpleAspectDetector = {
        detect: vi
          .fn<SimpleAspectDetector["detect"]>()
          .mockReturnValue([simpleEvent]),
        detectActive: vi.fn<SimpleAspectDetector["detectActive"]>(),
      };
      const mockCompositeAspectDetector = {
        detect: vi
          .fn<CompositeAspectDetector["detect"]>()
          .mockReturnValue([compositeEvent]),
      };
      const mockSimpleProgressiveDetector = {
        detectProgressive: vi
          .fn<ProgressiveAspectDetector["detectProgressive"]>()
          .mockReturnValue([simpleProgressiveEvent]),
      };
      const mockCompositeProgressiveDetector = {
        detectProgressive: vi
          .fn<ProgressiveAspectDetector["detectProgressive"]>()
          .mockReturnValue([compositeProgressiveEvent]),
      };
      const delegatedService = new AspectsService(
        [mockSimpleAspectDetector],
        new CompositeAspectsService(
          [mockCompositeAspectDetector],
          [mockCompositeProgressiveDetector],
        ),
        [mockSimpleProgressiveDetector],
        createMock<AspectEdgesService>(),
        new LoggerService(),
        new AspectsUtilitiesService(new MathService()),
        oneDuePair,
      );
      const coordinateEphemerisByBody = {} as Record<Body, CoordinateEphemeris>;

      const detectResult = delegatedService.detect({
        coordinateEphemerisByBody,
        minute,
        previousAspectBodies: [],
      });

      expect(mockSimpleAspectDetector.detect).toHaveBeenCalledExactlyOnceWith({
        bodies: ["sun", "moon"],
        coordinateEphemerisByBody,
        minute,
      });
      expect(mockCompositeAspectDetector.detect).toHaveBeenCalledWith({
        currentAspectBodies: [{ aspect: "conjunct", bodies: ["sun", "moon"] }],
        minute,
        previousAspectBodies: [],
      });
      expect(detectResult.events).toStrictEqual([simpleEvent, compositeEvent]);

      expect(
        delegatedService.detectProgressive([simpleEvent, compositeEvent]),
      ).toStrictEqual([simpleProgressiveEvent, compositeProgressiveEvent]);
      expect(
        mockSimpleProgressiveDetector.detectProgressive,
      ).toHaveBeenCalledExactlyOnceWith([simpleEvent, compositeEvent]);
      expect(
        mockCompositeProgressiveDetector.detectProgressive,
      ).toHaveBeenCalledExactlyOnceWith([simpleEvent, compositeEvent]);
    });
  });

  describe("detectProgressive over a sweep window", () => {
    const minute = moment.utc("2026-01-21T12:00:00Z");
    const buildEvent = (summary: string): DetectedCalendarEvent => ({
      description: summary,
      end: minute,
      start: minute,
      summary,
      tags: ["Astronomy", "Astrology"],
    });
    const window = {
      end: moment.utc("2026-01-31T23:59:00Z"),
      start: moment.utc("2026-01-01T00:00:00Z"),
    };

    it("pairs simple and composite spans without duplicating either across DI tokens", () => {
      const start = moment.utc("2026-01-10T00:00:00Z");
      const end = moment.utc("2026-01-12T00:00:00Z");
      const progressiveEvents = service.detectProgressive([
        {
          description: "Sun forming conjunct Moon",
          end: start,
          start,
          summary: "☀️☌🌙 Sun conjunct Moon",
          tags: [
            "Astronomy",
            "Astrology",
            "Major Aspect",
            "Sun",
            "Moon",
            "Conjunct",
            "Forming",
          ],
        },
        {
          description: "Sun dissolving conjunct Moon",
          end,
          start: end,
          summary: "☀️☌🌙 Sun conjunct Moon",
          tags: [
            "Astronomy",
            "Astrology",
            "Major Aspect",
            "Sun",
            "Moon",
            "Conjunct",
            "Dissolving",
          ],
        },
        {
          description: "Mars, Mercury, Sun, Venus stellium forming",
          end: start,
          start,
          summary: "🌟♂️☿☀️♀️ Mars, Mercury, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Forming",
            "Mars",
            "Mercury",
            "Sun",
            "Venus",
          ],
        },
        {
          description: "Mars, Mercury, Sun, Venus stellium dissolving",
          end,
          start: end,
          summary: "🌟♂️☿☀️♀️ Mars, Mercury, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Dissolving",
            "Mars",
            "Mercury",
            "Sun",
            "Venus",
          ],
        },
      ]);

      expect(progressiveEvents.map((event) => event.description)).toStrictEqual(
        ["Sun conjunct Moon", "Mars, Mercury, Sun, Venus stellium"],
      );
    });

    it("hands the detectors the events the aspect edges add", () => {
      const detected = buildEvent("detected");
      const edge = buildEvent("edge");
      const edges = createMock<AspectEdgesService>();
      edges.complete.mockReturnValue([edge]);
      edges.findJoins.mockReturnValue([]);
      const simpleDetector = {
        detectProgressive: vi
          .fn<ProgressiveAspectDetector["detectProgressive"]>()
          .mockReturnValue([]),
      };
      const compositeDetector = {
        detectProgressive: vi
          .fn<ProgressiveAspectDetector["detectProgressive"]>()
          .mockReturnValue([]),
      };
      const edgeService = new AspectsService(
        [],
        new CompositeAspectsService([], [compositeDetector]),
        [simpleDetector],
        edges,
        new LoggerService(),
        new AspectsUtilitiesService(new MathService()),
        oneDuePair,
      );

      edgeService.detectProgressive([detected], window);

      expect(edges.complete).toHaveBeenCalledWith([detected], window);
      expect(simpleDetector.detectProgressive).toHaveBeenCalledExactlyOnceWith([
        detected,
        edge,
      ]);
      expect(
        compositeDetector.detectProgressive,
      ).toHaveBeenCalledExactlyOnceWith([detected, edge]);
    });

    describe("compound aspects", () => {
      const boundary = (args: {
        aspect: string;
        bodies: [string, string];
        iso: string;
        phase: "Dissolving" | "Forming";
      }): DetectedCalendarEvent => {
        const date = moment.utc(args.iso);
        return {
          description: args.aspect,
          end: date,
          start: date,
          summary: args.aspect,
          tags: [
            "Astronomy",
            "Astrology",
            "Simple Aspect",
            ...args.bodies,
            args.aspect,
            args.phase,
          ],
        };
      };
      const trine = (
        phase: "Dissolving" | "Forming",
        iso: string,
      ): DetectedCalendarEvent =>
        boundary({ aspect: "Trine", bodies: ["Sun", "Moon"], iso, phase });
      const sextile = (
        phase: "Dissolving" | "Forming",
        iso: string,
      ): DetectedCalendarEvent =>
        boundary({ aspect: "Sextile", bodies: ["Sun", "Mars"], iso, phase });
      /** A compound existing while the trine and sextile hold. */
      const compositeDetector: CompositeAspectDetector = {
        detect: ({ currentAspectBodies, minute, previousAspectBodies }) => {
          const holds = (registry: AspectBodies[]): boolean =>
            ["trine", "sextile"].every((aspect) =>
              registry.some((entry) => entry.aspect === aspect),
            );
          const phase =
            (holds(currentAspectBodies) ? 1 : 0) -
            (holds(previousAspectBodies) ? 1 : 0);

          return phase === 0
            ? []
            : [
                {
                  description: "compound",
                  end: minute,
                  start: minute,
                  summary: "compound",
                  tags: [
                    "Compound Aspect",
                    phase > 0 ? "Forming" : "Dissolving",
                  ],
                },
              ];
        },
      };
      const detectCompounds = (
        inWindow: DetectedCalendarEvent[],
        edge: DetectedCalendarEvent[],
        sweep = window,
        joins: DetectedCalendarEvent[] = [],
      ): [string, string][] => {
        const edges = createMock<AspectEdgesService>();
        edges.complete.mockReturnValue(edge);
        edges.findJoins.mockReturnValue(joins);
        const detector = {
          detectProgressive: vi
            .fn<ProgressiveAspectDetector["detectProgressive"]>()
            .mockReturnValue([]),
        };
        const service = new AspectsService(
          [],
          new CompositeAspectsService([compositeDetector], [detector]),
          [],
          edges,
          new LoggerService(),
          new AspectsUtilitiesService(new MathService()),
          oneDuePair,
        );

        service.detectProgressive(inWindow, sweep);

        return (detector.detectProgressive.mock.calls.at(0)?.[0] ?? [])
          .filter((event) => event.tags.includes("Compound Aspect"))
          .map((event) => [event.tags.at(-1) ?? "", event.start.toISOString()]);
      };

      it("starts a compound before the window at the latest forming of its aspects", () => {
        expect(
          detectCompounds(
            [trine("Dissolving", "2026-01-10T00:00:00Z")],
            [
              trine("Forming", "2025-12-20T00:00:00Z"),
              sextile("Forming", "2025-12-28T06:30:00Z"),
              sextile("Dissolving", "2026-02-05T00:00:00Z"),
            ],
          ),
        ).toStrictEqual([["Forming", "2025-12-28T06:30:00.000Z"]]);
      });

      it("ends a compound after the window at the earliest dissolving of its aspects", () => {
        expect(
          detectCompounds(
            [trine("Forming", "2026-01-05T00:00:00Z")],
            [
              sextile("Forming", "2025-12-01T00:00:00Z"),
              sextile("Dissolving", "2026-02-20T00:00:00Z"),
              trine("Dissolving", "2026-02-10T12:00:00Z"),
            ],
          ),
        ).toStrictEqual([["Dissolving", "2026-02-10T12:00:00.000Z"]]);
      });

      it("begins a compound at the range's first minute when its aspects were clipped there", () => {
        const sweep = {
          end: moment.utc("1900-01-31T23:59:00Z"),
          start: moment.utc("1900-01-01T00:00:00Z"),
        };

        expect(
          detectCompounds(
            [trine("Dissolving", "1900-01-10T00:00:00Z")],
            [
              trine("Forming", "1900-01-01T00:00:00Z"),
              sextile("Forming", "1900-01-01T00:00:00Z"),
            ],
            sweep,
          ),
        ).toStrictEqual([["Forming", "1900-01-01T00:00:00.000Z"]]);
      });

      it("ends a compound at the range's last minute when its aspects were clipped there", () => {
        const sweep = {
          end: moment.utc("2100-12-31T23:59:00Z"),
          start: moment.utc("2100-12-01T00:00:00Z"),
        };

        expect(
          detectCompounds(
            [
              trine("Forming", "2100-12-05T00:00:00Z"),
              sextile("Forming", "2100-12-06T00:00:00Z"),
            ],
            [
              trine("Dissolving", "2100-12-31T23:59:00Z"),
              sextile("Dissolving", "2100-12-31T23:59:00Z"),
            ],
            sweep,
          ),
        ).toStrictEqual([["Dissolving", "2100-12-31T23:59:00.000Z"]]);
      });

      it("replays the conjunctions that join a stellium outside the window", () => {
        expect(
          detectCompounds(
            [trine("Forming", "2026-01-05T00:00:00Z")],
            [trine("Dissolving", "2026-02-20T00:00:00Z")],
            window,
            [
              sextile("Forming", "2026-02-03T00:00:00Z"),
              sextile("Dissolving", "2026-02-04T00:00:00Z"),
            ],
          ),
        ).toStrictEqual([
          ["Forming", "2026-02-03T00:00:00.000Z"],
          ["Dissolving", "2026-02-04T00:00:00.000Z"],
        ]);
      });

      it("drops the spans wholly outside the window", () => {
        const spanOf = (start: string, end: string): DetectedCalendarEvent => ({
          ...buildEvent(start),
          end: moment.utc(end),
          start: moment.utc(start),
        });
        const reaching = [
          spanOf("2025-12-01T00:00:00Z", "2026-01-01T00:00:00Z"),
          spanOf("2026-01-31T23:59:00Z", "2026-02-10T00:00:00Z"),
        ];
        const edges = createMock<AspectEdgesService>();
        edges.complete.mockReturnValue([]);
        edges.findJoins.mockReturnValue([]);
        const outsideService = new AspectsService(
          [],
          new CompositeAspectsService(
            [],
            [
              {
                detectProgressive: () => [
                  spanOf("2025-12-01T00:00:00Z", "2025-12-31T23:59:00Z"),
                  ...reaching,
                  spanOf("2026-02-01T00:00:00Z", "2026-02-10T00:00:00Z"),
                ],
              },
            ],
          ),
          [],
          edges,
          new LoggerService(),
          new AspectsUtilitiesService(new MathService()),
          oneDuePair,
        );

        expect(outsideService.detectProgressive([], window)).toStrictEqual(
          reaching,
        );
      });

      it("leaves the compound boundaries inside the window to the sweep", () => {
        expect(
          detectCompounds(
            [
              trine("Forming", "2026-01-05T00:00:00Z"),
              sextile("Forming", "2026-01-06T00:00:00Z"),
              trine("Dissolving", "2026-01-20T00:00:00Z"),
            ],
            [],
          ),
        ).toStrictEqual([]);
      });
    });

    it("adds no edges without a window", () => {
      const detected = buildEvent("detected");
      const edges = createMock<AspectEdgesService>();
      const simpleDetector = {
        detectProgressive: vi
          .fn<ProgressiveAspectDetector["detectProgressive"]>()
          .mockReturnValue([]),
      };
      const compositeDetector = {
        detectProgressive: vi
          .fn<ProgressiveAspectDetector["detectProgressive"]>()
          .mockReturnValue([]),
      };
      const plainService = new AspectsService(
        [],
        new CompositeAspectsService([], [compositeDetector]),
        [simpleDetector],
        edges,
        new LoggerService(),
        new AspectsUtilitiesService(new MathService()),
        oneDuePair,
      );

      plainService.detectProgressive([detected]);

      expect(edges.complete).not.toHaveBeenCalled();
      expect(simpleDetector.detectProgressive).toHaveBeenCalledExactlyOnceWith([
        detected,
      ]);
      expect(
        compositeDetector.detectProgressive,
      ).toHaveBeenCalledExactlyOnceWith([detected]);
    });
  });

  describe("seed", () => {
    it("returns every aspect already in orb and detects no compound at the start", () => {
      const minute = moment.utc("2026-10-01T04:00:00Z");
      const compositeEvent = {
        description: "T-Square",
        end: minute,
        start: minute,
        summary: "T-Square",
        tags: ["Astronomy", "Astrology", "Compound Aspect", "Forming"],
      } satisfies DetectedCalendarEvent;
      const majorActive = [
        { aspect: "opposite", bodies: ["mars", "pluto"] },
        { aspect: "square", bodies: ["mercury", "mars"] },
      ] satisfies AspectBodies[];
      const minorActive = [
        { aspect: "quincunx", bodies: ["sun", "neptune"] },
      ] satisfies AspectBodies[];
      const mockMajorDetector = {
        detect: vi.fn<SimpleAspectDetector["detect"]>(),
        detectActive: vi
          .fn<SimpleAspectDetector["detectActive"]>()
          .mockReturnValue(majorActive),
      };
      const mockMinorDetector = {
        detect: vi.fn<SimpleAspectDetector["detect"]>(),
        detectActive: vi
          .fn<SimpleAspectDetector["detectActive"]>()
          .mockReturnValue(minorActive),
      };
      const mockCompositeAspectDetector = {
        detect: vi
          .fn<CompositeAspectDetector["detect"]>()
          .mockReturnValue([compositeEvent]),
      };
      const seedingService = new AspectsService(
        [mockMajorDetector, mockMinorDetector],
        new CompositeAspectsService([mockCompositeAspectDetector], []),
        [],
        createMock<AspectEdgesService>(),
        new LoggerService(),
        new AspectsUtilitiesService(new MathService()),
        oneDuePair,
      );
      const coordinateEphemerisByBody = {} as Record<Body, CoordinateEphemeris>;

      const seeded = seedingService.seed({ coordinateEphemerisByBody, minute });

      expect(mockMajorDetector.detectActive).toHaveBeenCalledWith({
        coordinateEphemerisByBody,
        minute,
      });
      expect(seeded).toStrictEqual([...majorActive, ...minorActive]);
      expect(mockCompositeAspectDetector.detect).not.toHaveBeenCalled();
    });

    it("emits no simple-aspect events", () => {
      const minute = moment.utc("2026-10-01T04:00:00Z");
      const mockSimpleAspectDetector = {
        detect: vi.fn<SimpleAspectDetector["detect"]>(),
        detectActive: vi
          .fn<SimpleAspectDetector["detectActive"]>()
          .mockReturnValue([{ aspect: "trine", bodies: ["sun", "moon"] }]),
      };
      const seedingService = new AspectsService(
        [mockSimpleAspectDetector],
        new CompositeAspectsService([], []),
        [],
        createMock<AspectEdgesService>(),
        new LoggerService(),
        new AspectsUtilitiesService(new MathService()),
        oneDuePair,
      );

      const seeded = seedingService.seed({
        coordinateEphemerisByBody: {},
        minute,
      });

      expect(mockSimpleAspectDetector.detect).not.toHaveBeenCalled();
      expect(seeded).toStrictEqual([
        { aspect: "trine", bodies: ["sun", "moon"] },
      ]);
    });
  });
});
