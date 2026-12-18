import _ from "lodash";
import moment, { type Moment } from "moment-timezone";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { symbolByMajorAspect } from "../../../../symbol-aspects.constants";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { ProgressiveAspectService } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.service";
import { MajorAspectEventService } from "../major-aspect-event/major-aspect-event.service";

import { MajorAspectProgressiveService } from "./major-aspect-progressive.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { MajorAspect } from "../../../../aspects.types";

describe(MajorAspectProgressiveService, () => {
  let service: MajorAspectProgressiveService;
  let eventService: MajorAspectEventService;
  let privateService: {
    castAspectPartsToTypes: (args: {
      aspectCapitalized: string;
      body1Capitalized: string;
      body2Capitalized: string;
      tags: string[];
    }) => { aspect: string; body1: string; body2: string };
    getAspectGroupKey: (event: DetectedCalendarEvent) => string;
    getMajorAspectProgressiveEvent: (
      beginning: DetectedCalendarEvent,
      ending: DetectedCalendarEvent,
    ) => DetectedCalendarEvent;
    processAspectGroup: (
      aspectGroupKey: string,
      aspectGroupEvents: DetectedCalendarEvent[],
    ) => DetectedCalendarEvent[];
  };

  const testingModuleOptions = {
    providers: [
      EphemerisConstantsService,
      AspectsUtilitiesService,
      MajorAspectEventService,
      MathService,
      ProgressiveAspectService,
      ProgressiveUtilitiesService,
    ],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      MajorAspectProgressiveService,
      testingModuleOptions,
    );

    service = instance;
    eventService = await module.resolve(MajorAspectEventService);
    privateService = service as unknown as {
      castAspectPartsToTypes: (args: {
        aspectCapitalized: string;
        body1Capitalized: string;
        body2Capitalized: string;
        tags: string[];
      }) => { aspect: string; body1: string; body2: string };
      getAspectGroupKey: (event: DetectedCalendarEvent) => string;
      getMajorAspectProgressiveEvent: (
        beginning: DetectedCalendarEvent,
        ending: DetectedCalendarEvent,
      ) => DetectedCalendarEvent;
      processAspectGroup: (
        aspectGroupKey: string,
        aspectGroupEvents: DetectedCalendarEvent[],
      ) => DetectedCalendarEvent[];
    };
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MajorAspectProgressiveService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(MajorAspectProgressiveService);
  });

  describe("detectProgressive", () => {
    const createMajorAspectEvent = (
      body1: string,
      body2: string,
      aspect: string,
      phase: string,
      timestamp: Moment,
    ): DetectedCalendarEvent => ({
      description: `${body1} ${phase.toLowerCase()} ${aspect.toLowerCase()} ${body2}`,
      end: timestamp,
      start: timestamp,
      summary: `${symbolByBody[body1.toLowerCase() as Body]}${symbolByMajorAspect[aspect.toLowerCase() as MajorAspect]}${symbolByBody[body2.toLowerCase() as Body]} ${body1} ${aspect.toLowerCase()} ${body2}`,
      tags: [
        "Astronomy",
        "Astrology",
        "Major Aspect",
        body1,
        body2,
        aspect,
        phase,
      ],
    });

    it("spans an aspect to the north lunar node from the events as built", () => {
      const forming = eventService.buildMajorAspectEvent({
        body1: "moon",
        body2: "north lunar node",
        longitudeBody1: 10,
        longitudeBody2: 10,
        phase: "forming",
        timestamp: moment.utc("2026-02-17T04:00:00.000Z"),
      });
      const dissolving = eventService.buildMajorAspectEvent({
        body1: "moon",
        body2: "north lunar node",
        longitudeBody1: 10,
        longitudeBody2: 10,
        phase: "dissolving",
        timestamp: moment.utc("2026-02-18T04:00:00.000Z"),
      });

      const progressiveEvents = service.detectProgressive([
        forming,
        dissolving,
      ]);

      expect(progressiveEvents).toHaveLength(1);
      expect(progressiveEvents[0]?.description).toBe(
        "Moon conjunct North Lunar Node",
      );
      expect(progressiveEvents[0]?.start).toStrictEqual(forming.start);
      expect(progressiveEvents[0]?.end).toStrictEqual(dissolving.start);
    });

    it("creates progressive events from forming and dissolving pairs", () => {
      const forming = createMajorAspectEvent(
        "Sun",
        "Mercury",
        "Conjunct",
        "Forming",
        moment.utc("2024-03-21T10:00:00.000Z"),
      );
      const dissolving = createMajorAspectEvent(
        "Sun",
        "Mercury",
        "Conjunct",
        "Dissolving",
        moment.utc("2024-03-21T14:00:00.000Z"),
      );

      const progressiveEvents = service.detectProgressive([
        forming,
        dissolving,
      ]);

      expect(progressiveEvents).toHaveLength(1);
      expect(progressiveEvents[0]).toBeDefined();
      expect(progressiveEvents[0]?.start).toStrictEqual(forming.start);
      expect(progressiveEvents[0]?.end).toStrictEqual(dissolving.start);
      expect(progressiveEvents[0]?.tags).toContain("Simple Aspect");
      expect(progressiveEvents[0]?.tags).toContain("Major Aspect");
      expect(progressiveEvents[0]?.summary).toBe("☀️☌☿ Sun conjunct Mercury");
      expect(progressiveEvents[0]?.summary).toBe(
        forming.summary.replace(" forming", ""),
      );
    });

    it("handles multiple aspect types for same body pair", () => {
      const formingConjunct = createMajorAspectEvent(
        "Sun",
        "Mercury",
        "Conjunct",
        "Forming",
        moment.utc("2024-03-21T10:00:00.000Z"),
      );
      const dissolvingConjunct = createMajorAspectEvent(
        "Sun",
        "Mercury",
        "Conjunct",
        "Dissolving",
        moment.utc("2024-03-21T14:00:00.000Z"),
      );
      const formingOpposite = createMajorAspectEvent(
        "Sun",
        "Mercury",
        "Opposite",
        "Forming",
        moment.utc("2024-03-21T20:00:00.000Z"),
      );
      const dissolvingOpposite = createMajorAspectEvent(
        "Sun",
        "Mercury",
        "Opposite",
        "Dissolving",
        moment.utc("2024-03-22T00:00:00.000Z"),
      );

      const progressiveEvents = service.detectProgressive([
        formingConjunct,
        dissolvingConjunct,
        formingOpposite,
        dissolvingOpposite,
      ]);

      expect(progressiveEvents).toHaveLength(2);

      const conjunctDuration = progressiveEvents.find((event) =>
        event.description.includes("conjunct"),
      );
      const oppositeDuration = progressiveEvents.find((event) =>
        event.description.includes("opposite"),
      );

      expect(conjunctDuration).toBeDefined();
      expect(oppositeDuration).toBeDefined();
    });

    it("handles multiple body pairs", () => {
      const sunMercuryForming = createMajorAspectEvent(
        "Sun",
        "Mercury",
        "Conjunct",
        "Forming",
        moment.utc("2024-03-21T10:00:00.000Z"),
      );
      const sunMercuryDissolving = createMajorAspectEvent(
        "Sun",
        "Mercury",
        "Conjunct",
        "Dissolving",
        moment.utc("2024-03-21T14:00:00.000Z"),
      );
      const venusJupiterForming = createMajorAspectEvent(
        "Venus",
        "Jupiter",
        "Trine",
        "Forming",
        moment.utc("2024-03-21T12:00:00.000Z"),
      );
      const venusJupiterDissolving = createMajorAspectEvent(
        "Venus",
        "Jupiter",
        "Trine",
        "Dissolving",
        moment.utc("2024-03-21T16:00:00.000Z"),
      );

      const progressiveEvents = service.detectProgressive([
        sunMercuryForming,
        sunMercuryDissolving,
        venusJupiterForming,
        venusJupiterDissolving,
      ]);

      expect(progressiveEvents).toHaveLength(2);
    });

    it("filters out non-major-aspect events", () => {
      const majorAspectForming = createMajorAspectEvent(
        "Sun",
        "Venus",
        "Conjunct",
        "Forming",
        moment.utc("2024-03-21T10:00:00.000Z"),
      );
      const majorAspectDissolving = createMajorAspectEvent(
        "Sun",
        "Venus",
        "Conjunct",
        "Dissolving",
        moment.utc("2024-03-21T14:00:00.000Z"),
      );
      const nonAspectEvent: DetectedCalendarEvent = {
        description: "Sunrise",
        end: moment.utc("2024-03-21T12:00:00.000Z"),
        start: moment.utc("2024-03-21T12:00:00.000Z"),
        summary: "Sunrise",
        tags: ["Solar", "Daily Cycle"],
      };

      const progressiveEvents = service.detectProgressive([
        majorAspectForming,
        majorAspectDissolving,
        nonAspectEvent,
      ]);

      expect(progressiveEvents).toHaveLength(1);
    });

    it("handles empty events array", () => {
      const progressiveEvents = service.detectProgressive([]);

      expect(progressiveEvents).toHaveLength(0);
    });

    it("skips processing when aspect group key is empty", () => {
      const progressiveEvents = privateService.processAspectGroup("", []);

      expect(progressiveEvents).toStrictEqual([]);
    });

    it("returns empty key when group tags are incomplete", () => {
      expect(
        privateService.getAspectGroupKey({
          description: "invalid",
          end: moment.utc("2024-03-21T14:00:00.000Z"),
          start: moment.utc("2024-03-21T14:00:00.000Z"),
          summary: "invalid",
          tags: ["Astronomy", "Astrology", "Major Aspect"],
        }),
      ).toBe("");
    });

    it("throws when tags cannot extract aspect info", () => {
      const invalidEvent: DetectedCalendarEvent = {
        description: "invalid",
        end: moment.utc("2024-03-21T14:00:00.000Z"),
        start: moment.utc("2024-03-21T14:00:00.000Z"),
        summary: "invalid",
        tags: ["Astronomy", "Astrology", "Major Aspect", "Sun"],
      };

      expect(() =>
        privateService.getMajorAspectProgressiveEvent(
          invalidEvent,
          invalidEvent,
        ),
      ).toThrow("Could not extract aspect info from tags");
    });

    it("throws when type casting receives invalid tag values", () => {
      expect(() =>
        privateService.castAspectPartsToTypes({
          aspectCapitalized: "Invalid Aspect",
          body1Capitalized: "Invalid Body",
          body2Capitalized: "Moon",
          tags: ["Invalid Aspect", "Invalid Body", "Moon"],
        }),
      ).toThrow("Could not extract typed values from tags");
    });

    it("handles undefined sorted body entries before type casting", () => {
      const sortBySpy = vi
        .spyOn(_, "sortBy")
        .mockReturnValue([undefined, "Moon"] as unknown);
      const eventWithAspect: DetectedCalendarEvent = {
        description: "invalid",
        end: moment.utc("2024-03-21T14:00:00.000Z"),
        start: moment.utc("2024-03-21T14:00:00.000Z"),
        summary: "invalid",
        tags: ["Astronomy", "Astrology", "Major Aspect", "Conjunct", "Moon"],
      };

      expect(() =>
        privateService.getMajorAspectProgressiveEvent(
          eventWithAspect,
          eventWithAspect,
        ),
      ).toThrow("Could not extract typed values from tags");

      sortBySpy.mockRestore();
    });

    it("handles missing second sorted body entry before type casting", () => {
      const sortBySpy = vi
        .spyOn(_, "sortBy")
        .mockReturnValue(["Moon", undefined] as unknown);
      const eventWithAspect: DetectedCalendarEvent = {
        description: "invalid",
        end: moment.utc("2024-03-21T14:00:00.000Z"),
        start: moment.utc("2024-03-21T14:00:00.000Z"),
        summary: "invalid",
        tags: ["Astronomy", "Astrology", "Major Aspect", "Conjunct", "Moon"],
      };

      expect(() =>
        privateService.getMajorAspectProgressiveEvent(
          eventWithAspect,
          eventWithAspect,
        ),
      ).toThrow("Could not extract typed values from tags");

      sortBySpy.mockRestore();
    });

    it("spans a tangent conjunction that forms and dissolves without perfecting", () => {
      const forming = createMajorAspectEvent(
        "Mercury",
        "Venus",
        "Conjunct",
        "Forming",
        moment.utc("2026-02-16T03:00:00.000Z"),
      );
      const dissolving = createMajorAspectEvent(
        "Mercury",
        "Venus",
        "Conjunct",
        "Dissolving",
        moment.utc("2026-02-18T21:00:00.000Z"),
      );

      const progressiveEvents = service.detectProgressive([
        forming,
        dissolving,
      ]);

      expect(progressiveEvents).toHaveLength(1);
      expect(progressiveEvents[0]?.start).toStrictEqual(forming.start);
      expect(progressiveEvents[0]?.end).toStrictEqual(dissolving.start);
      expect(progressiveEvents[0]?.summary).toBe("☿☌♀️ Mercury conjunct Venus");
      expect(
        progressiveEvents.filter((event) => event.tags.includes("Perfective")),
      ).toHaveLength(0);
    });

    it("sorts body names alphabetically in progressive event", () => {
      const forming = createMajorAspectEvent(
        "Venus",
        "Sun",
        "Conjunct",
        "Forming",
        moment.utc("2024-03-21T10:00:00.000Z"),
      );
      const dissolving = createMajorAspectEvent(
        "Venus",
        "Sun",
        "Conjunct",
        "Dissolving",
        moment.utc("2024-03-21T14:00:00.000Z"),
      );

      const progressiveEvents = service.detectProgressive([
        forming,
        dissolving,
      ]);

      expect(progressiveEvents).toHaveLength(1);
      expect(progressiveEvents[0]).toBeDefined();
      expect(progressiveEvents[0]?.description).toContain("Sun");
      expect(progressiveEvents[0]?.description).toContain("Venus");
    });
  });
});
