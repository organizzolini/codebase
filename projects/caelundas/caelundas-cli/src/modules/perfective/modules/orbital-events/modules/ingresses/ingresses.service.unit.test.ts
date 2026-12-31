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
import { ingressBodies } from "../../../../perfective.constants";

import { TROPICAL_SIGNS } from "./ingresses.constants";
import { IngressesService } from "./ingresses.service";
import { IngressStaysService } from "./modules/ingress-stays/ingress-stays.service";
import { IngressesComposerService } from "./modules/ingresses-composer/ingresses-composer.service";
import { SignTransitsService } from "./modules/sign-transits/sign-transits.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../ephemeris/ephemeris.types";

describe(IngressesService, () => {
  let service: IngressesService;
  let ephemerisConstantsService: EphemerisConstantsService;
  let helperService: IngressesComposerService;
  let signTransitsService: SignTransitsService;
  let ingressStaysService: IngressStaysService;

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
    ephemerisConstantsService = await module.resolve(EphemerisConstantsService);
    helperService = await module.resolve(IngressesComposerService);
    signTransitsService = await module.resolve(SignTransitsService);
    ingressStaysService = await module.resolve(IngressStaysService);
  });

  /** A body's sign ingress at a time. */
  function ingress(
    body: Body,
    longitude: number,
    iso: string,
  ): DetectedCalendarEvent {
    return helperService.buildSignIngressEvent({
      body,
      date: moment.utc(iso),
      longitude,
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      IngressesService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(IngressesService);
  });

  describe("building an ingress", () => {
    const date = moment.utc("2024-03-20T03:06:00.000Z");

    it.each([
      [
        "buildSignIngressEvent",
        "sun",
        0,
        "☀️→♈ Sun ingress Aries",
        ["Sun", "Aries"],
      ],
      [
        "buildSignIngressEvent",
        "moon",
        30,
        "🌙→♉︎ Moon ingress Taurus",
        ["Moon", "Taurus"],
      ],
      [
        "buildDecanIngressEvent",
        "venus",
        10.5,
        "♀️2️⃣♈ Venus ingress decan 2 Aries",
        ["Decan", "Second Decan", "Venus", "Aries"],
      ],
      [
        "buildPeakIngressEvent",
        "mars",
        135,
        "♂️⛰️♌︎ Mars peak ingress Leo",
        ["Peak", "Mars", "Leo"],
      ],
    ] as const)(
      "%s puts the %s at %d degrees as %s",
      (method, body, longitude, summary, tags) => {
        expect(helperService[method]({ body, date, longitude })).toStrictEqual({
          description: summary.slice(summary.indexOf(" ") + 1),
          end: date,
          start: date,
          summary,
          tags: ["Astronomy", "Astrology", "Ingress", ...tags],
        });
      },
    );
  });

  describe("getIngressEvents", () => {
    const minute = moment.utc("2024-03-20T03:06:00.000Z");
    /** Ingresses of bodies moving for a minute; others have no data. */
    const detectMoves = (
      moves: Partial<
        Record<Body, readonly [previous: number, current: number]>
      >,
    ): string[] =>
      service
        .getIngressEvents({
          bodies: ingressBodies,
          coordinateEphemerisByBody: Object.fromEntries(
            ingressBodies.map((body) => {
              const [previous, current] = moves[body] ?? [
                Number.NaN,
                Number.NaN,
              ];

              return [
                body,
                {
                  [minute.clone().subtract(1, "minute").toISOString()]: {
                    latitude: 0,
                    longitude: previous,
                  },
                  [minute.toISOString()]: { latitude: 0, longitude: current },
                },
              ];
            }),
          ),
          minute,
        })
        .map((event) => event.description);

    it.each([
      ["a sign from the end of the zodiac", 359.9, 0.1, "Mars ingress Aries"],
      ["a sign", 59.9, 60.1, "Mars ingress Gemini"],
      ["a sign and not its first decan", 29.9, 30.1, "Mars ingress Taurus"],
      ["a sign backwards", 30.01, 29.99, "Mars ingress Aries"],
      ["a sign backwards past Libra", 210.01, 209.99, "Mars ingress Libra"],
      ["a sign backwards past Virgo", 180.01, 179.99, "Mars ingress Virgo"],
      ["a decan", 9.9, 10.1, "Mars ingress decan 2 Aries"],
      ["a peak", 134.9, 135.1, "Mars peak ingress Leo"],
      ["an earlier sign's peak", 44.9, 45.1, "Mars peak ingress Taurus"],
      ["a peak backwards", 195.1, 194.9, "Mars peak ingress Libra"],
    ])("enters %s, from %d to %d", (_kind, previous, current, description) => {
      expect(detectMoves({ mars: [previous, current] })).toStrictEqual([
        description,
      ]);
    });

    it.each([
      [45.4, 45.5],
      [15.4, 15.5],
      [140.4, 140.5],
      [100, 100],
    ])("finds nothing from %d to %d", (previous, current) => {
      expect(detectMoves({ mars: [previous, current] })).toStrictEqual([]);
    });

    it("lists sign ingresses, then decans, then peaks", () => {
      expect(
        detectMoves({
          mars: [29.9, 30.1],
          mercury: [9.9, 10.1],
          moon: [14.9, 15.1],
          sun: [19.9, 20.1],
          venus: [59.9, 60.1],
        }).map((description) => description.replace(/^\w+ /u, "")),
      ).toStrictEqual([
        "ingress Gemini",
        "ingress Taurus",
        "ingress decan 3 Aries",
        "ingress decan 2 Aries",
        "peak ingress Aries",
      ]);
    });
  });

  describe("getSignIngressProgressiveEvents", () => {
    it("creates progressive events for consecutive sign ingresses", () => {
      const events = [
        ingress("sun", 0, "2024-03-20T03:06:00.000Z"),
        ingress("sun", 30, "2024-04-19T15:00:00.000Z"),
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

    it("pairs each body's ingresses with its own", () => {
      expect(
        service
          .detectProgressive([
            ingress("sun", 300, "2025-01-10T10:00:00.000Z"),
            ingress("moon", 60, "2025-01-12T08:00:00.000Z"),
            ingress("moon", 90, "2025-01-14T15:00:00.000Z"),
            ingress("sun", 330, "2025-02-18T12:00:00.000Z"),
          ])
          .map((event) => [
            event.description,
            event.start.toISOString(),
            event.end.toISOString(),
          ]),
      ).toStrictEqual([
        [
          "Sun in Aquarius",
          "2025-01-10T10:00:00.000Z",
          "2025-02-18T12:00:00.000Z",
        ],
        [
          "Moon in Gemini",
          "2025-01-12T08:00:00.000Z",
          "2025-01-14T15:00:00.000Z",
        ],
      ]);
    });

    it("handles empty array", () => {
      const progressiveEvents = service.detectProgressive([]);

      expect(progressiveEvents).toHaveLength(0);
    });

    it("finds every ingress of a sweep that checks each body every minute, in fewer reads", () => {
      const start = moment.utc("2024-03-21T00:00:00.000Z");
      const minutes = Array.from({ length: 241 }, (_value, offset) =>
        start.clone().add(offset, "minutes"),
      );
      // Each body at its top speed, starting just short of a boundary or past one.
      const coordinateEphemerisByBody = Object.fromEntries(
        ingressBodies.map((body, index) => {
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
        return service.getIngressEvents({
          bodies: ingressBodies,
          coordinateEphemerisByBody,
          minute,
        });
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

      const tags = new Set(events.flatMap((event) => event.tags));

      expect(
        ingressBodies.filter(
          (body) => !tags.has(ephemerisConstantsService.bodyDisplayName(body)),
        ),
      ).toStrictEqual([]);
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
      const stay = ingress("sun", 30, "2026-03-02T00:00:00.000Z");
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

    describe("the sign of a longitude", () => {
      it.each([...TROPICAL_SIGNS.entries()])(
        "holds sign %i, %s, from its first degree up to the next sign",
        (index, sign) => {
          for (const degrees of [0, 15, 29.99]) {
            const { tags } = helperService.buildSignIngressEvent({
              body: "sun",
              date: moment.utc("2024-03-20T03:06:00.000Z"),
              longitude: index * 30 + degrees,
            });

            expect(tags).toContain(_.startCase(sign));
          }
        },
      );
    });

    describe("composer edge cases", () => {
      it("throws when building sign ingress for an out-of-range longitude", () => {
        expect(() => ingress("sun", 360, "2024-03-20T03:06:00.000Z")).toThrow(
          /longitude/i,
        );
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
          helperService.isSignIngress({
            currentLongitude: 30.1,
            previousLongitude: 29.9,
          }),
        ).toBe(true);

        expect(
          helperService.isSignIngress({
            currentLongitude: 0.1,
            previousLongitude: 359.9,
          }),
        ).toBe(true);
      });

      it("returns false when staying in same sign", () => {
        expect(
          helperService.isSignIngress({
            currentLongitude: 16,
            previousLongitude: 15,
          }),
        ).toBe(false);

        expect(
          helperService.isSignIngress({
            currentLongitude: 29.5,
            previousLongitude: 29,
          }),
        ).toBe(false);
      });
    });

    describe("getDecan", () => {
      it("returns decan 1 for degrees 0-9 within a sign", () => {
        expect(helperService.getDecan(0)).toBe(1);
        expect(helperService.getDecan(9)).toBe(1);
        expect(helperService.getDecan(30)).toBe(1);
        expect(helperService.getDecan(39)).toBe(1);
      });

      it("returns decan 2 for degrees 10-19 within a sign", () => {
        expect(helperService.getDecan(10)).toBe(2);
        expect(helperService.getDecan(19)).toBe(2);
        expect(helperService.getDecan(40)).toBe(2);
        expect(helperService.getDecan(49)).toBe(2);
      });

      it("returns decan 3 for degrees 20-29 within a sign", () => {
        expect(helperService.getDecan(20)).toBe(3);
        expect(helperService.getDecan(29)).toBe(3);
        expect(helperService.getDecan(50)).toBe(3);
        expect(helperService.getDecan(59)).toBe(3);
      });
    });

    describe("isDecanIngress", () => {
      it("returns true when crossing decan boundary within same sign", () => {
        expect(
          helperService.isDecanIngress({
            currentLongitude: 10.1,
            previousLongitude: 9.9,
          }),
        ).toBe(true);

        expect(
          helperService.isDecanIngress({
            currentLongitude: 20.1,
            previousLongitude: 19.9,
          }),
        ).toBe(true);
      });

      it("returns true when crossing sign boundary (also decan boundary)", () => {
        expect(
          helperService.isDecanIngress({
            currentLongitude: 30.1,
            previousLongitude: 29.9,
          }),
        ).toBe(true);
      });

      it("returns false when staying in same decan", () => {
        expect(
          helperService.isDecanIngress({
            currentLongitude: 6,
            previousLongitude: 5,
          }),
        ).toBe(false);

        expect(
          helperService.isDecanIngress({
            currentLongitude: 16,
            previousLongitude: 15,
          }),
        ).toBe(false);
      });
    });

    describe("isPeakIngress", () => {
      it("returns true when crossing 15 degrees within a sign", () => {
        expect(
          helperService.isPeakIngress({
            currentLongitude: 15.1,
            previousLongitude: 14.9,
          }),
        ).toBe(true);

        expect(
          helperService.isPeakIngress({
            currentLongitude: 45.1,
            previousLongitude: 44.9,
          }),
        ).toBe(true);
      });

      it("returns true when crossing 15 degrees backwards", () => {
        expect(
          helperService.isPeakIngress({
            currentLongitude: 44.9,
            previousLongitude: 45.1,
          }),
        ).toBe(true);
      });

      it("returns false when not crossing 15 degrees", () => {
        expect(
          helperService.isPeakIngress({
            currentLongitude: 11,
            previousLongitude: 10,
          }),
        ).toBe(false);

        expect(
          helperService.isPeakIngress({
            currentLongitude: 17,
            previousLongitude: 16,
          }),
        ).toBe(false);
      });

      it("returns false when crossing sign boundary (not peak)", () => {
        expect(
          helperService.isPeakIngress({
            currentLongitude: 30.1,
            previousLongitude: 29.9,
          }),
        ).toBe(false);
      });
    });
  });
});
