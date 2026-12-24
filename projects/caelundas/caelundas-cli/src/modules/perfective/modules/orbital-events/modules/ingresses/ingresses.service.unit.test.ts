import _ from "lodash";
import moment from "moment";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { maximumSpeedByBody } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-bodies.constants";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import {
  ingressBodies as decanIngressBodies,
  ingressBodies as peakIngressBodies,
  ingressBodies as signIngressBodies,
} from "../../../../perfective.constants";

import { IngressesService } from "./ingresses.service";
import { IngressStaysService } from "./modules/ingress-stays/ingress-stays.service";
import { IngressesComposerService } from "./modules/ingresses-composer/ingresses-composer.service";
import { SignTransitsService } from "./modules/sign-transits/sign-transits.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";

interface ServicePrivate {
  getDecan: (longitude: number) => number;
  isDecanIngress: (args: {
    currentLongitude: number;
    previousLongitude: number;
  }) => boolean;
  isPeakIngress: (args: {
    currentLongitude: number;
    previousLongitude: number;
  }) => boolean;
  isSignIngress: (args: {
    currentLongitude: number;
    previousLongitude: number;
  }) => boolean;
}

describe(IngressesService, () => {
  let service: IngressesService;
  let helperService: IngressesComposerService;
  let signTransitsService: SignTransitsService;
  let ingressStaysService: IngressStaysService;
  let s: ServicePrivate;

  const testingModuleOptions = {
    imports: [BoundarySearchModule, EphemerisModule],
    providers: [
      EphemerisConstantsService,
      IngressesComposerService,
      IngressStaysService,
      MathService,
      SignTransitsService,
    ],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      IngressesService,
      testingModuleOptions,
    );
    service = instance;
    helperService = await module.resolve(IngressesComposerService);
    signTransitsService = await module.resolve(SignTransitsService);
    ingressStaysService = await module.resolve(IngressStaysService);
    s = helperService;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      IngressesService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(IngressesService);
  });

  describe("getSignIngressEvent", () => {
    it("creates a sign ingress event for Sun entering Aries", () => {
      const event = service.buildSignIngressEvent({
        body: "sun",
        date: moment.utc("2024-03-20T03:06:00.000Z"),
        longitude: 0, // 0° = Aries
      });

      expect(event).toMatchObject({
        description: expect.stringContaining("Sun") as string,
        end: moment.utc("2024-03-20T03:06:00.000Z"),
        start: moment.utc("2024-03-20T03:06:00.000Z"),
        summary: expect.stringContaining("Aries") as string,
        tags: expect.arrayContaining<string>([
          "Astronomy",
          "Astrology",
          "Ingress",
        ]) as string[],
      });
      expect(event.tags).toContain("Aries");
      expect(event.tags).toContain("Sun");
    });

    it("creates a sign ingress event for Moon entering Taurus", () => {
      const event = service.buildSignIngressEvent({
        body: "moon",
        date: moment.utc("2024-03-15T12:30:00.000Z"),
        longitude: 30, // 30° = Taurus
      });

      expect(event.summary).toContain("Taurus");
      expect(event.description).toContain("Moon");
      expect(event.tags).toContain("Taurus");
      expect(event.tags).toContain("Moon");
    });
  });

  describe("getSignIngressEvents", () => {
    it("detects sign ingress when longitude crosses sign boundary", () => {
      const currentMinute = moment("2024-03-20T03:06:00.000Z");
      const previousMinute = currentMinute.clone().subtract(1, "minute");

      // Create ephemeris for all bodies with NaN longitudes except sun
      const coordinateEphemerisByBody = {} as Record<Body, CoordinateEphemeris>;
      for (const body of signIngressBodies) {
        coordinateEphemerisByBody[body] = {
          [currentMinute.toISOString()]: { latitude: 0, longitude: Number.NaN },
          [previousMinute.toISOString()]: {
            latitude: 0,
            longitude: Number.NaN,
          },
        };
      }

      // Sun crossing from Pisces (359.9°) to Aries (0.1°)
      coordinateEphemerisByBody.sun = {
        [currentMinute.toISOString()]: { latitude: 0, longitude: 0.1 },
        [previousMinute.toISOString()]: { latitude: 0, longitude: 359.9 },
      };

      const events = service.getSignIngressEvents({
        coordinateEphemerisByBody,
        minute: currentMinute,
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.summary).toContain("Aries");
      expect(events[0]?.tags).toContain("Sun");
    });

    it("does not detect ingress when no boundary is crossed", () => {
      const currentMinute = moment("2024-03-15T12:00:00.000Z");
      const previousMinute = currentMinute.clone().subtract(1, "minute");

      // Create ephemeris for all bodies with NaN longitudes except moon
      const coordinateEphemerisByBody = {} as Record<Body, CoordinateEphemeris>;
      for (const body of signIngressBodies) {
        coordinateEphemerisByBody[body] = {
          [currentMinute.toISOString()]: { latitude: 0, longitude: Number.NaN },
          [previousMinute.toISOString()]: {
            latitude: 0,
            longitude: Number.NaN,
          },
        };
      }

      // Moon at 45.5° Taurus (no boundary crossing)
      coordinateEphemerisByBody.moon = {
        [currentMinute.toISOString()]: { latitude: 0, longitude: 45.5 },
        [previousMinute.toISOString()]: { latitude: 0, longitude: 45.4 },
      };

      const events = service.getSignIngressEvents({
        coordinateEphemerisByBody,
        minute: currentMinute,
      });

      expect(events).toHaveLength(0);
    });
  });

  describe("getDecanIngressEvent", () => {
    it("creates a decan ingress event", () => {
      const event = service.buildDecanIngressEvent({
        body: "venus",
        date: moment.utc("2024-04-05T10:00:00.000Z"),
        longitude: 10.5, // Decan 2 of Aries
      });

      expect(event).toMatchObject({
        end: moment.utc("2024-04-05T10:00:00.000Z"),
        start: moment.utc("2024-04-05T10:00:00.000Z"),
      });
      expect(event.tags).toContain("Decan");
      expect(event.tags).toContain("Second Decan");
      expect(event.tags).toContain("Aries");
      expect(event.tags).toContain("Venus");
    });

    it("leaves the plain ingress arrow out of its symbols", () => {
      const event = service.buildDecanIngressEvent({
        body: "venus",
        date: moment.utc("2024-04-05T10:00:00.000Z"),
        longitude: 10.5,
      });

      expect(event.summary).toBe("♀️2️⃣♈ Venus ingress decan 2 Aries");
    });
  });

  describe("getDecanIngressEvents", () => {
    it("detects decan ingress but exclude sign ingress", () => {
      const currentMinute = moment("2024-04-05T10:00:00.000Z");
      const previousMinute = currentMinute.clone().subtract(1, "minute");

      // Create ephemeris for all bodies with NaN longitudes except venus
      const coordinateEphemerisByBody = {} as Record<Body, CoordinateEphemeris>;
      for (const body of decanIngressBodies) {
        coordinateEphemerisByBody[body] = {
          [currentMinute.toISOString()]: { latitude: 0, longitude: Number.NaN },
          [previousMinute.toISOString()]: {
            latitude: 0,
            longitude: Number.NaN,
          },
        };
      }

      // Venus crossing decan boundary at 10°
      coordinateEphemerisByBody.venus = {
        [currentMinute.toISOString()]: { latitude: 0, longitude: 10.1 },
        [previousMinute.toISOString()]: { latitude: 0, longitude: 9.9 },
      };

      const events = service.getDecanIngressEvents({
        coordinateEphemerisByBody,
        minute: currentMinute,
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.tags).toContain("Decan");
    });

    it("does not detect ingress when no decan boundary is crossed", () => {
      const currentMinute = moment("2024-04-10T12:00:00.000Z");
      const previousMinute = currentMinute.clone().subtract(1, "minute");

      // Create ephemeris for all bodies with NaN longitudes except venus
      const coordinateEphemerisByBody = {} as Record<Body, CoordinateEphemeris>;
      for (const body of decanIngressBodies) {
        coordinateEphemerisByBody[body] = {
          [currentMinute.toISOString()]: { latitude: 0, longitude: Number.NaN },
          [previousMinute.toISOString()]: {
            latitude: 0,
            longitude: Number.NaN,
          },
        };
      }

      // Venus at 15.5° Aries (no decan boundary)
      coordinateEphemerisByBody.venus = {
        [currentMinute.toISOString()]: { latitude: 0, longitude: 15.5 },
        [previousMinute.toISOString()]: { latitude: 0, longitude: 15.4 },
      };

      const events = service.getDecanIngressEvents({
        coordinateEphemerisByBody,
        minute: currentMinute,
      });

      expect(events).toHaveLength(0);
    });
  });

  describe("getPeakIngressEvent", () => {
    it("creates a peak ingress event", () => {
      const event = service.buildPeakIngressEvent({
        body: "mars",
        date: moment.utc("2024-06-15T16:00:00.000Z"),
        longitude: 135, // 15° Leo (120° + 15°)
      });

      expect(event).toMatchObject({
        end: moment.utc("2024-06-15T16:00:00.000Z"),
        start: moment.utc("2024-06-15T16:00:00.000Z"),
      });
      expect(event.tags).toContain("Peak");
      expect(event.tags).toContain("Leo");
      expect(event.tags).toContain("Mars");
    });

    it("leaves the plain ingress arrow out of its symbols", () => {
      const event = service.buildPeakIngressEvent({
        body: "mars",
        date: moment.utc("2024-06-15T16:00:00.000Z"),
        longitude: 135,
      });

      expect(event.summary).toBe("♂️⛰️♌︎ Mars peak ingress Leo");
    });
  });

  describe("getPeakIngressEvents", () => {
    // Every body has NaN longitudes except mars, which moves from
    // `previousLongitude` to `currentLongitude` over one minute.
    const detectMars = (
      previousLongitude: number,
      currentLongitude: number,
    ): DetectedCalendarEvent[] => {
      const currentMinute = moment("2026-10-25T12:00:00.000Z");
      const previousMinute = currentMinute.clone().subtract(1, "minute");
      const coordinateEphemerisByBody = {} as Record<Body, CoordinateEphemeris>;
      for (const body of peakIngressBodies) {
        coordinateEphemerisByBody[body] = {
          [currentMinute.toISOString()]: { latitude: 0, longitude: Number.NaN },
          [previousMinute.toISOString()]: {
            latitude: 0,
            longitude: Number.NaN,
          },
        };
      }
      coordinateEphemerisByBody.mars = {
        [currentMinute.toISOString()]: {
          latitude: 0,
          longitude: currentLongitude,
        },
        [previousMinute.toISOString()]: {
          latitude: 0,
          longitude: previousLongitude,
        },
      };
      return service.getPeakIngressEvents({
        coordinateEphemerisByBody,
        minute: currentMinute,
      });
    };

    it("detects peak ingress when crossing 15° midpoint", () => {
      // Mars crossing 15° peak in Leo
      const events = detectMars(134.9, 135.1);

      expect(events).toHaveLength(1);
      expect(events[0]?.tags).toContain("Peak");
    });

    it("does not detect ingress when no peak boundary is crossed", () => {
      // Mars at 140.5° (no peak boundary)
      expect(detectMars(140.4, 140.5)).toHaveLength(0);
    });

    it("detects a backward crossing of 15 degrees", () => {
      expect(detectMars(195.1, 194.9)).toHaveLength(1);
    });

    it("does not detect a peak when re-entering a sign backwards", () => {
      // 210.01 -> 209.99 is Scorpio -> Libra, 180.01 -> 179.99 is Libra ->
      // Virgo, 30.01 -> 29.99 is Taurus -> Aries; none is a peak.
      expect(detectMars(210.01, 209.99)).toHaveLength(0);
      expect(detectMars(180.01, 179.99)).toHaveLength(0);
      expect(detectMars(30.01, 29.99)).toHaveLength(0);
    });

    it("does not detect a peak when entering a sign forwards", () => {
      expect(detectMars(29.99, 30.01)).toHaveLength(0);
    });
  });

  describe("getSignIngressProgressiveEvents", () => {
    it("creates progressive events for consecutive sign ingresses", () => {
      const events = [
        service.buildSignIngressEvent({
          body: "sun",
          date: moment.utc("2024-03-20T03:06:00.000Z"),
          longitude: 0,
        }),
        service.buildSignIngressEvent({
          body: "sun",
          date: moment.utc("2024-04-19T15:00:00.000Z"),
          longitude: 30,
        }),
      ];

      const progressiveEvents = service.detectProgressive(events);

      expect(progressiveEvents).toHaveLength(1);
      expect(progressiveEvents[0]?.start).toStrictEqual(
        moment.utc("2024-03-20T03:06:00.000Z"),
      );
      expect(progressiveEvents[0]?.end).toStrictEqual(
        moment.utc("2024-04-19T15:00:00.000Z"),
      );
      expect(progressiveEvents[0]?.tags).toContain("Sun");
      expect(progressiveEvents[0]?.tags).toContain("Aries");
    });

    it("handles empty array", () => {
      const progressiveEvents = service.detectProgressive([]);

      expect(progressiveEvents).toHaveLength(0);
    });

    it("aggregates sign, decan, and peak ingress detection results", () => {
      const minute = moment.utc("2024-03-21T12:00:00.000Z");
      const detectSignSpy = vi
        .spyOn(service, "getSignIngressEvents")
        .mockReturnValue([
          {
            description: "sign ingress",
            end: minute,
            start: minute,
            summary: "sign",
            tags: ["Astronomy", "Astrology", "Ingress", "Sign"],
          },
        ]);
      const detectDecanSpy = vi
        .spyOn(service, "getDecanIngressEvents")
        .mockReturnValue([
          {
            description: "decan ingress",
            end: minute,
            start: minute,
            summary: "decan",
            tags: ["Astronomy", "Astrology", "Ingress", "Decan"],
          },
        ]);
      const detectPeakSpy = vi
        .spyOn(service, "getPeakIngressEvents")
        .mockReturnValue([
          {
            description: "peak ingress",
            end: minute,
            start: minute,
            summary: "peak",
            tags: ["Astronomy", "Astrology", "Ingress", "Peak"],
          },
        ]);

      const events = service.detect({
        coordinateEphemerisByBody: Object.fromEntries(
          signIngressBodies.map((body) => [
            body,
            { [minute.toISOString()]: { latitude: 0, longitude: 5 } },
          ]),
        ),
        minute,
      });

      expect(events).toHaveLength(3);

      detectSignSpy.mockRestore();
      detectDecanSpy.mockRestore();
      detectPeakSpy.mockRestore();
    });

    it("finds every ingress of a sweep that checks each body every minute, in fewer reads", () => {
      const start = moment.utc("2024-03-21T00:00:00.000Z");
      const minutes = Array.from({ length: 241 }, (_value, offset) =>
        start.clone().add(offset, "minutes"),
      );
      // Each body at its top speed, starting just short of a boundary or past one.
      const coordinateEphemerisByBody = Object.fromEntries(
        signIngressBodies.map((body, index) => {
          const speed = Math.min(maximumSpeedByBody[body], 360);
          return [
            body,
            Object.fromEntries(
              minutes.map((minute, offset) => [
                minute.toISOString(),
                {
                  latitude: 0,
                  longitude:
                    (index * 5 - speed / 24 + (speed * offset) / 1440 + 360) %
                    360,
                },
              ]),
            ),
          ];
        }),
      );
      const composerSpy = vi.spyOn(helperService, "getLongitudes");
      const everyMinute = minutes.slice(1).flatMap((minute) => {
        const args = { coordinateEphemerisByBody, minute };
        return [
          ...service.getSignIngressEvents(args),
          ...service.getDecanIngressEvents(args),
          ...service.getPeakIngressEvents(args),
        ];
      });
      const readsEveryMinute = composerSpy.mock.calls.length;
      composerSpy.mockClear();
      const scheduled = minutes
        .slice(1)
        .flatMap((minute) =>
          service.detect({ coordinateEphemerisByBody, minute }),
        );

      expect(everyMinute.length).toBeGreaterThan(50);
      expect(scheduled).toStrictEqual(everyMinute);
      expect(composerSpy.mock.calls.length).toBeLessThan(readsEveryMinute / 2);

      composerSpy.mockRestore();
    });

    it("skips progressive processing for empty body group keys", () => {
      const groupedByBodySpy = vi
        .spyOn(helperService, "groupSignIngressEventsByBody")
        .mockReturnValue({
          "": [
            {
              description: "anonymous ingress",
              end: moment.utc("2024-03-21T12:00:00.000Z"),
              start: moment.utc("2024-03-21T12:00:00.000Z"),
              summary: "anonymous ingress",
              tags: ["Astronomy", "Astrology", "Ingress", "Aries"],
            },
          ],
          Sun: [
            {
              description: "sun ingress aries",
              end: moment.utc("2024-03-21T12:00:00.000Z"),
              start: moment.utc("2024-03-21T12:00:00.000Z"),
              summary: "sun ingress aries",
              tags: ["Astronomy", "Astrology", "Ingress", "Sun", "Aries"],
            },
          ],
        });
      const filterSignIngressEventsSpy = vi
        .spyOn(helperService, "filterSignIngressEvents")
        .mockReturnValue([]);
      const buildProgressiveSpansForBodySpy = vi
        .spyOn(helperService, "buildProgressiveSpansForBody")
        .mockReturnValue([
          {
            description: "sun span",
            end: moment.utc("2024-03-22T12:00:00.000Z"),
            start: moment.utc("2024-03-21T12:00:00.000Z"),
            summary: "sun span",
            tags: ["Astronomy", "Astrology", "Ingress", "Sun"],
          },
        ]);

      const progressiveEvents = service.detectProgressive([]);

      expect(progressiveEvents).toHaveLength(1);
      expect(buildProgressiveSpansForBodySpy).toHaveBeenCalledTimes(1);
      expect(buildProgressiveSpansForBodySpy).toHaveBeenCalledWith(
        "Sun",
        expect.any(Array),
      );

      groupedByBodySpy.mockRestore();
      filterSignIngressEventsSpy.mockRestore();
      buildProgressiveSpansForBodySpy.mockRestore();
    });
  });

  describe("detectProgressive over a sweep window", () => {
    const window = {
      end: moment.utc("2026-03-31T23:59:00.000Z"),
      start: moment.utc("2026-03-01T00:00:00.000Z"),
    };
    const entryStart = moment.utc("2026-02-10T08:00:00.000Z");
    const exitStart = moment.utc("2026-04-12T16:30:00.000Z");

    const ingress = (
      body: Body,
      longitude: number,
      iso: string,
    ): DetectedCalendarEvent =>
      service.buildSignIngressEvent({
        body,
        date: moment.utc(iso),
        longitude,
      });
    const staysOf = (
      events: DetectedCalendarEvent[],
      bodyName: string,
    ): [string, string, string][] =>
      events
        .filter((event) => event.tags.includes(bodyName))
        .map((event) => [
          event.description,
          event.start.toISOString(),
          event.end.toISOString(),
        ]);

    beforeEach(() => {
      vi.spyOn(signTransitsService, "getEntry").mockReturnValue({
        sign: "pisces",
        start: entryStart,
      });
      vi.spyOn(signTransitsService, "getExit").mockReturnValue(exitStart);
      vi.spyOn(ingressStaysService, "detect").mockReturnValue([]);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("gives a body that never changes sign one stay from its true entry to its true exit", () => {
      const events = service.detectProgressive([], window);

      expect(staysOf(events, "Pluto")).toStrictEqual([
        [
          "Pluto in Pisces",
          "2026-02-10T08:00:00.000Z",
          "2026-04-12T16:30:00.000Z",
        ],
      ]);
    });

    it("gives every ingress body a stay, whether or not it crossed a sign", () => {
      const events = service.detectProgressive(
        [ingress("sun", 0, "2026-03-20T14:46:00.000Z")],
        window,
      );

      for (const body of signIngressBodies) {
        expect(
          events.some((event) => event.tags.includes(_.startCase(body))),
        ).toBe(true);
      }
    });

    it("splits a window with one ingress into the stay underway and the stay it begins", () => {
      const events = service.detectProgressive(
        [ingress("sun", 0, "2026-03-20T14:46:00.000Z")],
        window,
      );

      expect(staysOf(events, "Sun")).toStrictEqual([
        [
          "Sun in Pisces",
          "2026-02-10T08:00:00.000Z",
          "2026-03-20T14:46:00.000Z",
        ],
        [
          "Sun in Aries",
          "2026-03-20T14:46:00.000Z",
          "2026-04-12T16:30:00.000Z",
        ],
      ]);
    });

    it("chains consecutive ingresses end to start", () => {
      const events = service.detectProgressive(
        [
          ingress("moon", 30, "2026-03-05T01:00:00.000Z"),
          ingress("moon", 60, "2026-03-07T11:00:00.000Z"),
          ingress("moon", 90, "2026-03-09T20:00:00.000Z"),
        ],
        window,
      );

      expect(staysOf(events, "Moon")).toStrictEqual([
        [
          "Moon in Pisces",
          "2026-02-10T08:00:00.000Z",
          "2026-03-05T01:00:00.000Z",
        ],
        [
          "Moon in Taurus",
          "2026-03-05T01:00:00.000Z",
          "2026-03-07T11:00:00.000Z",
        ],
        [
          "Moon in Gemini",
          "2026-03-07T11:00:00.000Z",
          "2026-03-09T20:00:00.000Z",
        ],
        [
          "Moon in Cancer",
          "2026-03-09T20:00:00.000Z",
          "2026-04-12T16:30:00.000Z",
        ],
      ]);
    });

    it("gives a retrograde re-entry its own stay in the sign it left", () => {
      const events = service.detectProgressive(
        [
          ingress("mars", 30, "2026-03-05T00:00:00.000Z"),
          ingress("mars", 29.9, "2026-03-15T00:00:00.000Z"),
          ingress("mars", 30, "2026-03-25T00:00:00.000Z"),
        ],
        window,
      );

      expect(
        staysOf(events, "Mars").map(([description]) => description),
      ).toStrictEqual([
        "Mars in Pisces",
        "Mars in Taurus",
        "Mars in Aries",
        "Mars in Taurus",
      ]);
    });

    it("starts a stay on the window's first minute when an ingress lands there", () => {
      const events = service.detectProgressive(
        [ingress("venus", 30, "2026-03-01T00:00:00.000Z")],
        window,
      );

      expect(staysOf(events, "Venus")[1]).toStrictEqual([
        "Venus in Taurus",
        "2026-03-01T00:00:00.000Z",
        "2026-04-12T16:30:00.000Z",
      ]);
    });

    it("adds the decan and half stays of the window to the sign stays", () => {
      const stay = service.buildSignIngressEvent({
        body: "sun",
        date: moment.utc("2026-03-02T00:00:00.000Z"),
        longitude: 30,
      });
      vi.spyOn(ingressStaysService, "detect").mockReturnValue([stay]);

      const events = service.detectProgressive([], window);

      expect(events).toContain(stay);
    });

    it("leaves bodies without ingresses out when no window is given", () => {
      expect(service.detectProgressive([])).toStrictEqual([]);
    });
  });

  describe("private utility methods", () => {
    beforeEach(() => {
      vi.restoreAllMocks();
    });

    describe("degreeRangeBySign", () => {
      it("has correct ranges for all signs", () => {
        expect(IngressesService.degreeRangeBySign.aries).toStrictEqual({
          maximum: 30,
          minimum: 0,
        });
        expect(IngressesService.degreeRangeBySign.taurus).toStrictEqual({
          maximum: 60,
          minimum: 30,
        });
        expect(IngressesService.degreeRangeBySign.gemini).toStrictEqual({
          maximum: 90,
          minimum: 60,
        });
        expect(IngressesService.degreeRangeBySign.cancer).toStrictEqual({
          maximum: 120,
          minimum: 90,
        });
        expect(IngressesService.degreeRangeBySign.leo).toStrictEqual({
          maximum: 150,
          minimum: 120,
        });
        expect(IngressesService.degreeRangeBySign.virgo).toStrictEqual({
          maximum: 180,
          minimum: 150,
        });
        expect(IngressesService.degreeRangeBySign.libra).toStrictEqual({
          maximum: 210,
          minimum: 180,
        });
        expect(IngressesService.degreeRangeBySign.scorpio).toStrictEqual({
          maximum: 240,
          minimum: 210,
        });
        expect(IngressesService.degreeRangeBySign.sagittarius).toStrictEqual({
          maximum: 270,
          minimum: 240,
        });
        expect(IngressesService.degreeRangeBySign.capricorn).toStrictEqual({
          maximum: 300,
          minimum: 270,
        });
        expect(IngressesService.degreeRangeBySign.aquarius).toStrictEqual({
          maximum: 330,
          minimum: 300,
        });
        expect(IngressesService.degreeRangeBySign.pisces).toStrictEqual({
          maximum: 360,
          minimum: 330,
        });
      });
    });

    describe("getSign", () => {
      it("returns correct sign for start of each sign", () => {
        expect(IngressesService.getSign(0)).toBe("aries");
        expect(IngressesService.getSign(30)).toBe("taurus");
        expect(IngressesService.getSign(60)).toBe("gemini");
        expect(IngressesService.getSign(90)).toBe("cancer");
        expect(IngressesService.getSign(120)).toBe("leo");
        expect(IngressesService.getSign(150)).toBe("virgo");
        expect(IngressesService.getSign(180)).toBe("libra");
        expect(IngressesService.getSign(210)).toBe("scorpio");
        expect(IngressesService.getSign(240)).toBe("sagittarius");
        expect(IngressesService.getSign(270)).toBe("capricorn");
        expect(IngressesService.getSign(300)).toBe("aquarius");
        expect(IngressesService.getSign(330)).toBe("pisces");
      });

      it("returns correct sign for middle of each sign", () => {
        expect(IngressesService.getSign(15)).toBe("aries");
        expect(IngressesService.getSign(45)).toBe("taurus");
        expect(IngressesService.getSign(75)).toBe("gemini");
        expect(IngressesService.getSign(105)).toBe("cancer");
        expect(IngressesService.getSign(135)).toBe("leo");
        expect(IngressesService.getSign(165)).toBe("virgo");
        expect(IngressesService.getSign(195)).toBe("libra");
        expect(IngressesService.getSign(225)).toBe("scorpio");
        expect(IngressesService.getSign(255)).toBe("sagittarius");
        expect(IngressesService.getSign(285)).toBe("capricorn");
        expect(IngressesService.getSign(315)).toBe("aquarius");
        expect(IngressesService.getSign(345)).toBe("pisces");
      });

      it("returns correct sign for end of each sign (exclusive)", () => {
        expect(IngressesService.getSign(29.99)).toBe("aries");
        expect(IngressesService.getSign(59.99)).toBe("taurus");
        expect(IngressesService.getSign(89.99)).toBe("gemini");
        expect(IngressesService.getSign(119.99)).toBe("cancer");
        expect(IngressesService.getSign(149.99)).toBe("leo");
        expect(IngressesService.getSign(179.99)).toBe("virgo");
        expect(IngressesService.getSign(209.99)).toBe("libra");
        expect(IngressesService.getSign(239.99)).toBe("scorpio");
        expect(IngressesService.getSign(269.99)).toBe("sagittarius");
        expect(IngressesService.getSign(299.99)).toBe("capricorn");
        expect(IngressesService.getSign(329.99)).toBe("aquarius");
        expect(IngressesService.getSign(359.99)).toBe("pisces");
      });

      it("throws for longitude outside 0-360 range", () => {
        expect(() => IngressesService.getSign(360)).toThrow(/longitude/i);
        expect(() => IngressesService.getSign(-1)).toThrow(/longitude/i);
        expect(() => IngressesService.getSign(400)).toThrow(/longitude/i);
      });
    });

    describe("composer edge cases", () => {
      it("throws when building sign ingress for an out-of-range longitude", () => {
        expect(() =>
          helperService.buildSignIngressEvent({
            body: "sun",
            date: moment.utc("2024-03-20T03:06:00.000Z"),
            longitude: 360,
          }),
        ).toThrow(/longitude/i);
      });

      it("skips progressive span creation when entering or exiting event is missing", () => {
        const sortBySpy = vi.spyOn(_, "sortBy").mockReturnValue([
          {
            description: "Sun ingress Aries",
            end: moment.utc("2024-03-20T03:06:00.000Z"),
            start: moment.utc("2024-03-20T03:06:00.000Z"),
            summary: "Sun ingress Aries",
            tags: ["Astronomy", "Astrology", "Ingress", "Sun", "Aries"],
          },
          undefined,
        ] as unknown);

        expect(
          helperService.buildProgressiveSpansForBody("Sun", []),
        ).toStrictEqual([]);

        sortBySpy.mockRestore();
      });

      it("groups ingress events without a known body under an empty key", () => {
        const groupedEvents = helperService.groupSignIngressEventsByBody([
          {
            description: "Anonymous ingress",
            end: moment.utc("2024-03-20T03:06:00.000Z"),
            start: moment.utc("2024-03-20T03:06:00.000Z"),
            summary: "Anonymous ingress",
            tags: ["Astronomy", "Astrology", "Ingress", "Aries"],
          },
        ]);

        expect(groupedEvents[""]).toHaveLength(1);
      });

      it("throws when sign cannot be extracted from tags", () => {
        expect(() =>
          helperService.extractSignAndBodyFromTags(
            ["Astronomy", "Astrology", "Ingress", "Sun"],
            "Sun",
          ),
        ).toThrow("Could not extract sign from tags");
      });

      it("throws when extracted tags cannot be cast to typed values", () => {
        expect(() =>
          helperService.extractSignAndBodyFromTags(
            ["Astronomy", "Astrology", "Ingress", "Sun", "Aries"],
            "NotABody",
          ),
        ).toThrow("Could not extract typed values from tags");
      });

      it("throws when decan value is invalid", () => {
        const getDecanSpy = vi
          .spyOn(helperService, "getDecan")
          .mockReturnValue(4);

        expect(() => helperService.resolveDecan(10)).toThrow(
          "Invalid decan value: 4",
        );

        getDecanSpy.mockRestore();
      });
    });

    describe("isSignIngress", () => {
      it("returns true when crossing sign boundary", () => {
        expect(
          s.isSignIngress({ currentLongitude: 30.1, previousLongitude: 29.9 }),
        ).toBe(true);

        expect(
          s.isSignIngress({ currentLongitude: 0.1, previousLongitude: 359.9 }),
        ).toBe(true);
      });

      it("returns false when staying in same sign", () => {
        expect(
          s.isSignIngress({ currentLongitude: 16, previousLongitude: 15 }),
        ).toBe(false);

        expect(
          s.isSignIngress({ currentLongitude: 29.5, previousLongitude: 29 }),
        ).toBe(false);
      });
    });

    describe("getDecan", () => {
      it("returns decan 1 for degrees 0-9 within a sign", () => {
        expect(s.getDecan(0)).toBe(1);
        expect(s.getDecan(9)).toBe(1);
        expect(s.getDecan(30)).toBe(1);
        expect(s.getDecan(39)).toBe(1);
      });

      it("returns decan 2 for degrees 10-19 within a sign", () => {
        expect(s.getDecan(10)).toBe(2);
        expect(s.getDecan(19)).toBe(2);
        expect(s.getDecan(40)).toBe(2);
        expect(s.getDecan(49)).toBe(2);
      });

      it("returns decan 3 for degrees 20-29 within a sign", () => {
        expect(s.getDecan(20)).toBe(3);
        expect(s.getDecan(29)).toBe(3);
        expect(s.getDecan(50)).toBe(3);
        expect(s.getDecan(59)).toBe(3);
      });
    });

    describe("isDecanIngress", () => {
      it("returns true when crossing decan boundary within same sign", () => {
        expect(
          s.isDecanIngress({ currentLongitude: 10.1, previousLongitude: 9.9 }),
        ).toBe(true);

        expect(
          s.isDecanIngress({ currentLongitude: 20.1, previousLongitude: 19.9 }),
        ).toBe(true);
      });

      it("returns true when crossing sign boundary (also decan boundary)", () => {
        expect(
          s.isDecanIngress({ currentLongitude: 30.1, previousLongitude: 29.9 }),
        ).toBe(true);
      });

      it("returns false when staying in same decan", () => {
        expect(
          s.isDecanIngress({ currentLongitude: 6, previousLongitude: 5 }),
        ).toBe(false);

        expect(
          s.isDecanIngress({ currentLongitude: 16, previousLongitude: 15 }),
        ).toBe(false);
      });
    });

    describe("isPeakIngress", () => {
      it("returns true when crossing 15 degrees within a sign", () => {
        expect(
          s.isPeakIngress({ currentLongitude: 15.1, previousLongitude: 14.9 }),
        ).toBe(true);

        expect(
          s.isPeakIngress({ currentLongitude: 45.1, previousLongitude: 44.9 }),
        ).toBe(true);
      });

      it("returns true when crossing 15 degrees backwards", () => {
        expect(
          s.isPeakIngress({ currentLongitude: 44.9, previousLongitude: 45.1 }),
        ).toBe(true);
      });

      it("returns false when not crossing 15 degrees", () => {
        expect(
          s.isPeakIngress({ currentLongitude: 11, previousLongitude: 10 }),
        ).toBe(false);

        expect(
          s.isPeakIngress({ currentLongitude: 17, previousLongitude: 16 }),
        ).toBe(false);
      });

      it("returns false when crossing sign boundary (not peak)", () => {
        expect(
          s.isPeakIngress({ currentLongitude: 30.1, previousLongitude: 29.9 }),
        ).toBe(false);
      });
    });
  });
});
