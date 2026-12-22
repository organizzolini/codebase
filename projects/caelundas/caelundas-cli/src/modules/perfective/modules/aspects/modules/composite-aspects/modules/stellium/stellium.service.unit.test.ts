import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { aspectBodies } from "../../../../aspects.constants";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { ProgressiveCompoundEventService } from "../../../aspects-utilities/modules/progressive-compound-event/progressive-compound-event.service";

import { StelliumService } from "./stellium.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";

describe(StelliumService, () => {
  let service: StelliumService;

  const testingModuleOptions = {
    providers: [
      EphemerisConstantsService,
      AspectGraphService,
      ProgressiveCompoundEventService,
      ProgressiveUtilitiesService,
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      StelliumService,
      testingModuleOptions,
    );
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      StelliumService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(StelliumService);
  });

  describe("detect", () => {
    describe("stellium composition", () => {
      it("does not generate perfective Stellium events (only forming/dissolving)", () => {
        const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");

        // 4-body stellium: Sun, Moon, Mars, Venus all in conjunction
        const edges: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
          { aspect: "conjunct", bodies: ["sun", "mars"] },
          { aspect: "conjunct", bodies: ["sun", "venus"] },
          { aspect: "conjunct", bodies: ["moon", "mars"] },
          { aspect: "conjunct", bodies: ["moon", "venus"] },
          { aspect: "conjunct", bodies: ["mars", "venus"] },
        ];
        const currentAspectBodies = edges;
        const previousAspectBodies = edges;

        const events = service.detect({
          currentAspectBodies,
          minute: currentMinute,
          previousAspectBodies,
        });

        // Should return no events because pattern exists in prev/current/next (null phase)
        expect(events).toHaveLength(0);
      });

      it("detects forming Stellium when pattern appears", () => {
        const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");

        // Complete 4-body stellium only at current minute
        const currentAspectBodies: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
          { aspect: "conjunct", bodies: ["sun", "mars"] },
          { aspect: "conjunct", bodies: ["sun", "venus"] },
          { aspect: "conjunct", bodies: ["moon", "mars"] },
          { aspect: "conjunct", bodies: ["moon", "venus"] },
          { aspect: "conjunct", bodies: ["mars", "venus"] },
        ];
        // Pattern doesn't exist at previous minute (only Sun-Moon was conjunct)
        const previousAspectBodies: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
        ];

        const events = service.detect({
          currentAspectBodies,
          minute: currentMinute,
          previousAspectBodies,
        });

        expect(events.length).toBeGreaterThanOrEqual(1);

        const stellium = events.find((e) => e.tags.includes("Stellium"));

        expect(stellium).toBeDefined();
        expect(stellium?.tags).toContain("Forming");
        expect(stellium?.tags).toContain("4 Body");
      });

      it("returns empty array when fewer than 3 conjunctions exist", () => {
        const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");

        // Only 2 conjunctions (need 3 for a 3-body stellium)
        const currentAspectBodies: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
          { aspect: "conjunct", bodies: ["sun", "mars"] },
        ];
        const previousAspectBodies: AspectBodies[] = [];

        const events = service.detect({
          currentAspectBodies,
          minute: currentMinute,
          previousAspectBodies,
        });

        expect(events).toHaveLength(0);
      });

      it("skips clusters with fewer than 3 bodies", () => {
        const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");

        // Three separate conjunct pairs (none forms a stellium)
        const currentAspectBodies: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
          { aspect: "conjunct", bodies: ["mars", "mercury"] },
          { aspect: "conjunct", bodies: ["jupiter", "venus"] },
        ];
        const previousAspectBodies: AspectBodies[] = [];

        const events = service.detect({
          currentAspectBodies,
          minute: currentMinute,
          previousAspectBodies,
        });

        expect(events).toHaveLength(0);
      });

      it("detects the smallest stellium, three bodies", () => {
        const events = service.detect({
          currentAspectBodies: [
            { aspect: "conjunct", bodies: ["sun", "moon"] },
            { aspect: "conjunct", bodies: ["sun", "mars"] },
            { aspect: "conjunct", bodies: ["moon", "mars"] },
          ],
          minute: moment.utc("2024-03-21T12:00:00.000Z"),
          previousAspectBodies: [],
        });

        expect(events.map((event) => event.description)).toStrictEqual([
          "Mars, Moon, Sun stellium forming",
        ]);
      });

      it("rejects incomplete stellium (not all pairs conjunct)", () => {
        const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");

        // 4 bodies but Mars-Venus conjunction is missing
        const edges: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
          { aspect: "conjunct", bodies: ["sun", "mars"] },
          { aspect: "conjunct", bodies: ["sun", "venus"] },
          { aspect: "conjunct", bodies: ["moon", "mars"] },
          { aspect: "conjunct", bodies: ["moon", "venus"] },
          // Mars-Venus conjunction missing
        ];
        const currentAspectBodies = edges;
        const previousAspectBodies = edges;

        const events = service.detect({
          currentAspectBodies,
          minute: currentMinute,
          previousAspectBodies,
        });

        expect(events).toHaveLength(0);
      });

      it("returns empty array for invalid aspect events", () => {
        const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");

        const currentAspectBodies: AspectBodies[] = [];
        const previousAspectBodies: AspectBodies[] = [];

        const events = service.detect({
          currentAspectBodies,
          minute: currentMinute,
          previousAspectBodies,
        });

        expect(events).toHaveLength(0);
      });

      it("generates event with correct tags and description", () => {
        const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");

        // Complete 4-body stellium only at current minute
        const currentAspectBodies: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
          { aspect: "conjunct", bodies: ["sun", "mars"] },
          { aspect: "conjunct", bodies: ["sun", "venus"] },
          { aspect: "conjunct", bodies: ["moon", "mars"] },
          { aspect: "conjunct", bodies: ["moon", "venus"] },
          { aspect: "conjunct", bodies: ["mars", "venus"] },
        ];
        // Pattern doesn't exist at previous minute (only Sun-Moon was conjunct)
        const previousAspectBodies: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
        ];

        const events = service.detect({
          currentAspectBodies,
          minute: currentMinute,
          previousAspectBodies,
        });

        expect(events.length).toBeGreaterThanOrEqual(1);

        const stellium = events.find((e) => e.tags.includes("Stellium"));

        expect(stellium).toBeDefined();
        expect(stellium?.tags).toContain("Astronomy");
        expect(stellium?.tags).toContain("Astrology");
        expect(stellium?.tags).toContain("Compound Aspect");
        expect(stellium?.tags).toContain("Stellium");
        expect(stellium?.tags).toContain("4 Body");
        expect(stellium?.tags).toContain("Forming");
        expect(stellium?.summary).toContain("");
        expect(stellium?.description).toContain("stellium forming");
      });

      it("titles a stellium with its symbol and a span without its phase", () => {
        const formingMinute = moment.utc("2026-01-17T12:00:00.000Z");
        const dissolvingMinute = moment.utc("2026-01-19T08:00:00.000Z");
        const cluster: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "mercury"] },
          { aspect: "conjunct", bodies: ["sun", "venus"] },
          { aspect: "conjunct", bodies: ["sun", "mars"] },
          { aspect: "conjunct", bodies: ["mercury", "venus"] },
          { aspect: "conjunct", bodies: ["mercury", "mars"] },
          { aspect: "conjunct", bodies: ["venus", "mars"] },
        ];
        const boundaries = [
          ...service.detect({
            currentAspectBodies: cluster,
            minute: formingMinute,
            previousAspectBodies: [],
          }),
          ...service.detect({
            currentAspectBodies: [],
            minute: dissolvingMinute,
            previousAspectBodies: cluster,
          }),
        ];

        const titles = [
          ...boundaries,
          ...service.detectProgressive(boundaries),
        ].map((event) => event.summary);

        expect(titles).toStrictEqual([
          "🌟♂️☿☀️♀️ Mars, Mercury, Sun, Venus stellium",
          "🌟♂️☿☀️♀️ Mars, Mercury, Sun, Venus stellium",
          "🌟♂️☿☀️♀️ Mars, Mercury, Sun, Venus stellium",
        ]);
      });

      it("detects 5-body stellium", () => {
        const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");

        // 5-body stellium: Sun, Moon, Mars, Venus, Jupiter (10 conjunctions)
        const currentAspectBodies: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
          { aspect: "conjunct", bodies: ["sun", "mars"] },
          { aspect: "conjunct", bodies: ["sun", "venus"] },
          { aspect: "conjunct", bodies: ["sun", "jupiter"] },
          { aspect: "conjunct", bodies: ["moon", "mars"] },
          { aspect: "conjunct", bodies: ["moon", "venus"] },
          { aspect: "conjunct", bodies: ["moon", "jupiter"] },
          { aspect: "conjunct", bodies: ["mars", "venus"] },
          { aspect: "conjunct", bodies: ["mars", "jupiter"] },
          { aspect: "conjunct", bodies: ["venus", "jupiter"] },
        ];
        // Pattern doesn't exist at previous minute (only Sun-Moon was conjunct)
        const previousAspectBodies: AspectBodies[] = [
          { aspect: "conjunct", bodies: ["sun", "moon"] },
        ];

        const events = service.detect({
          currentAspectBodies,
          minute: currentMinute,
          previousAspectBodies,
        });

        expect(events.length).toBeGreaterThanOrEqual(1);

        const stellium = events.find((e) => e.tags.includes("5 Body"));

        expect(stellium).toBeDefined();
        expect(stellium?.tags).toContain("Stellium");
        expect(stellium?.tags).toContain("5 Body");
      });
    });
  });

  describe("detectProgressive", () => {
    /** The boundary `detect` emits when `members` gain or lose their last leg. */
    function boundary(
      members: Body[],
      phase: "dissolving" | "forming",
      time: string,
    ): DetectedCalendarEvent[] {
      const legs = members.flatMap((first, index) =>
        members.slice(index + 1).map((second): AspectBodies => ({
          aspect: "conjunct",
          bodies: [first, second],
        })),
      );
      const [complete, broken] = [legs, legs.slice(1)];
      return service.detect({
        currentAspectBodies: phase === "forming" ? complete : broken,
        minute: moment.utc(time),
        previousAspectBodies: phase === "forming" ? broken : complete,
      });
    }

    /** Each span as "start → end". */
    function spansOf(events: DetectedCalendarEvent[]): string[] {
      return service
        .detectProgressive(events)
        .map(
          (event) =>
            `${event.start.toISOString()} → ${event.end.toISOString()}`,
        );
    }

    const members: Body[] = ["mars", "mercury", "sun", "venus"];

    it("does not bridge a forming with no dissolving to a later occurrence's", () => {
      expect(
        spansOf([
          ...boundary(members, "forming", "2026-01-15T00:00:00.000Z"),
          ...boundary(members, "forming", "2026-01-16T00:00:00.000Z"),
          ...boundary(members, "dissolving", "2026-01-17T00:00:00.000Z"),
        ]),
      ).toStrictEqual(["2026-01-16T00:00:00.000Z → 2026-01-17T00:00:00.000Z"]);
    });

    it("spans a stellium once when its boundaries repeat", () => {
      const forming = boundary(members, "forming", "2026-01-15T00:00:00.000Z");
      const dissolving = boundary(
        members,
        "dissolving",
        "2026-01-17T00:00:00.000Z",
      );

      expect(
        spansOf([...forming, ...forming, ...dissolving, ...dissolving]),
      ).toStrictEqual(["2026-01-15T00:00:00.000Z → 2026-01-17T00:00:00.000Z"]);
    });

    it("drops a stellium that forms and dissolves on the same minute", () => {
      expect(
        spansOf([
          ...boundary(members, "forming", "2026-01-15T00:00:00.000Z"),
          ...boundary(members, "dissolving", "2026-01-15T00:00:00.000Z"),
        ]),
      ).toStrictEqual([]);
    });

    it("returns empty array for empty input", () => {
      const events = service.detectProgressive([]);

      expect(events).toHaveLength(0);
    });

    it("returns empty array when no stellium events exist", () => {
      const events: DetectedCalendarEvent[] = [
        {
          description: "Sun conjunct Moon",
          end: moment.utc("2024-03-21T13:00:00.000Z"),
          start: moment.utc("2024-03-21T12:00:00.000Z"),
          summary: "Sun conjunct Moon",
          tags: ["Astronomy", "Astrology", "Simple Aspect"],
        },
      ];

      const progressiveEvents = service.detectProgressive(events);

      expect(progressiveEvents).toHaveLength(0);
    });

    it("creates progressive event from forming to dissolving pair", () => {
      const formingEvent: DetectedCalendarEvent = {
        description: "Mars, Moon, Sun, Venus stellium forming",
        end: moment.utc("2024-03-21T10:00:00.000Z"),
        start: moment.utc("2024-03-21T10:00:00.000Z"),
        summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Stellium",
          "4 Body",
          "Forming",
          "Mars",
          "Moon",
          "Sun",
          "Venus",
        ],
      };

      const dissolvingEvent: DetectedCalendarEvent = {
        description: "Mars, Moon, Sun, Venus stellium dissolving",
        end: moment.utc("2024-03-21T14:00:00.000Z"),
        start: moment.utc("2024-03-21T14:00:00.000Z"),
        summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Stellium",
          "4 Body",
          "Dissolving",
          "Mars",
          "Moon",
          "Sun",
          "Venus",
        ],
      };

      const progressiveEvents = service.detectProgressive([
        formingEvent,
        dissolvingEvent,
      ]);

      expect(progressiveEvents).toHaveLength(1);
      expect(progressiveEvents[0]?.start).toStrictEqual(formingEvent.start);
      expect(progressiveEvents[0]?.end).toStrictEqual(dissolvingEvent.start);
      expect(progressiveEvents[0]?.summary).toContain(
        "Mars, Moon, Sun, Venus stellium",
      );
      expect(progressiveEvents[0]?.description).toBe(
        "Mars, Moon, Sun, Venus stellium",
      );
      expect(progressiveEvents[0]?.tags).not.toContain("Forming");
      expect(progressiveEvents[0]?.tags).not.toContain("Dissolving");
    });

    it("does not create progressive event when only forming exists", () => {
      const formingEvent: DetectedCalendarEvent = {
        description: "Mars, Moon, Sun, Venus stellium forming",
        end: moment.utc("2024-03-21T10:00:00.000Z"),
        start: moment.utc("2024-03-21T10:00:00.000Z"),
        summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Stellium",
          "4 Body",
          "Forming",
          "Mars",
          "Moon",
          "Sun",
          "Venus",
        ],
      };

      const progressiveEvents = service.detectProgressive([formingEvent]);

      expect(progressiveEvents).toHaveLength(0);
    });

    it("does not create progressive event when only dissolving exists", () => {
      const dissolvingEvent: DetectedCalendarEvent = {
        description: "Mars, Moon, Sun, Venus stellium dissolving",
        end: moment.utc("2024-03-21T14:00:00.000Z"),
        start: moment.utc("2024-03-21T14:00:00.000Z"),
        summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Stellium",
          "4 Body",
          "Dissolving",
          "Mars",
          "Moon",
          "Sun",
          "Venus",
        ],
      };

      const progressiveEvents = service.detectProgressive([dissolvingEvent]);

      expect(progressiveEvents).toHaveLength(0);
    });

    it("handles multiple forming/dissolving pairs", () => {
      const events: DetectedCalendarEvent[] = [
        {
          description: "Mars, Moon, Sun, Venus stellium forming",
          end: moment.utc("2024-03-21T10:00:00.000Z"),
          start: moment.utc("2024-03-21T10:00:00.000Z"),
          summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Forming",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
        {
          description: "Mars, Moon, Sun, Venus stellium dissolving",
          end: moment.utc("2024-03-21T14:00:00.000Z"),
          start: moment.utc("2024-03-21T14:00:00.000Z"),
          summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Dissolving",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
        {
          description: "Mars, Moon, Sun, Venus stellium forming",
          end: moment.utc("2024-03-22T10:00:00.000Z"),
          start: moment.utc("2024-03-22T10:00:00.000Z"),
          summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Forming",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
        {
          description: "Mars, Moon, Sun, Venus stellium dissolving",
          end: moment.utc("2024-03-22T14:00:00.000Z"),
          start: moment.utc("2024-03-22T14:00:00.000Z"),
          summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Dissolving",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
      ];

      const progressiveEvents = service.detectProgressive(events);

      expect(progressiveEvents).toHaveLength(2);
      expect(progressiveEvents[0]?.start).toStrictEqual(
        moment.utc("2024-03-21T10:00:00.000Z"),
      );
      expect(progressiveEvents[0]?.end).toStrictEqual(
        moment.utc("2024-03-21T14:00:00.000Z"),
      );
      expect(progressiveEvents[1]?.start).toStrictEqual(
        moment.utc("2024-03-22T10:00:00.000Z"),
      );
      expect(progressiveEvents[1]?.end).toStrictEqual(
        moment.utc("2024-03-22T14:00:00.000Z"),
      );
    });

    it("handles different body combinations separately", () => {
      const events: DetectedCalendarEvent[] = [
        // First body combination
        {
          description: "Mars, Moon, Sun, Venus stellium forming",
          end: moment.utc("2024-03-21T10:00:00.000Z"),
          start: moment.utc("2024-03-21T10:00:00.000Z"),
          summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Forming",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
        {
          description: "Mars, Moon, Sun, Venus stellium dissolving",
          end: moment.utc("2024-03-21T14:00:00.000Z"),
          start: moment.utc("2024-03-21T14:00:00.000Z"),
          summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Dissolving",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
        // Different body combination
        {
          description: "Jupiter, Mars, Saturn, Sun stellium forming",
          end: moment.utc("2024-03-21T11:00:00.000Z"),
          start: moment.utc("2024-03-21T11:00:00.000Z"),
          summary: "✨☉♂♃♄ Jupiter, Mars, Saturn, Sun stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Forming",
            "Jupiter",
            "Mars",
            "Saturn",
            "Sun",
          ],
        },
        {
          description: "Jupiter, Mars, Saturn, Sun stellium dissolving",
          end: moment.utc("2024-03-21T15:00:00.000Z"),
          start: moment.utc("2024-03-21T15:00:00.000Z"),
          summary: "✨☉♂♃♄ Jupiter, Mars, Saturn, Sun stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Dissolving",
            "Jupiter",
            "Mars",
            "Saturn",
            "Sun",
          ],
        },
      ];

      const progressiveEvents = service.detectProgressive(events);

      expect(progressiveEvents).toHaveLength(2);
      expect(progressiveEvents[0]?.tags).toContain("Venus");
      expect(progressiveEvents[0]?.tags).toContain("Moon");
      expect(progressiveEvents[1]?.tags).toContain("Jupiter");
      expect(progressiveEvents[1]?.tags).toContain("Saturn");
    });

    it("handles different stellium sizes separately", () => {
      const events: DetectedCalendarEvent[] = [
        // 4-body stellium
        {
          description: "Mars, Moon, Sun, Venus stellium forming",
          end: moment.utc("2024-03-21T10:00:00.000Z"),
          start: moment.utc("2024-03-21T10:00:00.000Z"),
          summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Forming",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
        {
          description: "Mars, Moon, Sun, Venus stellium dissolving",
          end: moment.utc("2024-03-21T14:00:00.000Z"),
          start: moment.utc("2024-03-21T14:00:00.000Z"),
          summary: "✨☉☽♂♀ Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "4 Body",
            "Dissolving",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
        // 5-body stellium with same bodies
        {
          description: "Jupiter, Mars, Moon, Sun, Venus stellium forming",
          end: moment.utc("2024-03-21T11:00:00.000Z"),
          start: moment.utc("2024-03-21T11:00:00.000Z"),
          summary: "✨☉☽♂♃♀ Jupiter, Mars, Moon, Sun, Venus stellium",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "5 Body",
            "Forming",
            "Jupiter",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
        {
          description: "Jupiter, Mars, Moon, Sun, Venus stellium dissolving",
          end: moment.utc("2024-03-21T15:00:00.000Z"),
          start: moment.utc("2024-03-21T15:00:00.000Z"),
          summary:
            "✨☉☽♂♃♀ Jupiter, Mars, Moon, Sun, Venus stellium dissolving",
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            "Stellium",
            "5 Body",
            "Dissolving",
            "Jupiter",
            "Mars",
            "Moon",
            "Sun",
            "Venus",
          ],
        },
      ];

      const progressiveEvents = service.detectProgressive(events);

      expect(progressiveEvents).toHaveLength(2);
      expect(progressiveEvents[0]?.tags).toContain("4 Body");
      expect(progressiveEvents[1]?.tags).toContain("5 Body");
    });
  });

  it("names a clique of thirteen bodies with the largest stellium symbol", () => {
    const bodies = aspectBodies.slice(0, 13);
    const edges: AspectBodies[] = [];
    for (const [index, first] of bodies.entries()) {
      for (const second of bodies.slice(index + 1)) {
        edges.push({ aspect: "conjunct", bodies: [first, second] });
      }
    }

    const events = service.detect({
      currentAspectBodies: edges,
      minute: moment.utc("2024-03-21T12:00:00.000Z"),
      previousAspectBodies: [],
    });

    const stellium = events.find((event) => event.tags.includes("Stellium"));
    expect(stellium?.tags).toContain("12 Body");
    expect(stellium?.tags).not.toContain("13 Body");
    expect(stellium?.summary.startsWith("🎆")).toBe(true);
  });
});
