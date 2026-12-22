import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";

import { MajorAspectEventService } from "./major-aspect-event.service";

describe(MajorAspectEventService, () => {
  let service: MajorAspectEventService;
  let aspectsUtilitiesService: AspectsUtilitiesService;

  const testingModuleOptions = {
    providers: [
      EphemerisConstantsService,
      AspectsUtilitiesService,
      MathService,
    ],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      MajorAspectEventService,
      testingModuleOptions,
    );

    service = instance;
    aspectsUtilitiesService = await module.resolve(AspectsUtilitiesService);
  });

  describe("buildMajorAspectEvent", () => {
    it("names multi-word bodies in start case, matching the progressive grouping", () => {
      const event = service.buildMajorAspectEvent({
        body1: "moon",
        body2: "north lunar node",
        longitudeBody1: 10,
        longitudeBody2: 10,
        phase: "forming",
        timestamp: moment.utc("2026-02-17T12:00:00.000Z"),
      });

      expect(event.description).toBe("Moon forming conjunct North Lunar Node");
      expect(event.tags).toContain("North Lunar Node");
      expect(event.tags).not.toContain("North lunar node");
    });

    it("creates perfective conjunction event", () => {
      const timestamp = moment.utc("2024-03-21T12:00:00.000Z");
      const event = service.buildMajorAspectEvent({
        body1: "sun",
        body2: "moon",
        longitudeBody1: 0,
        longitudeBody2: 0,
        phase: "perfective",
        timestamp,
      });

      expect(event.summary).toBe("☀️☌🌙 Sun conjunct Moon");
      expect(event.description).toBe("Sun perfective conjunct Moon");
      expect(event.tags).toContain("Astronomy");
      expect(event.tags).toContain("Astrology");
      expect(event.tags).toContain("Major Aspect");
      expect(event.tags).toContain("Sun");
      expect(event.tags).toContain("Moon");
      expect(event.tags).toContain("Conjunct");
      expect(event.tags).toContain("Perfective");
      expect(event.start).toStrictEqual(timestamp);
      expect(event.end).toStrictEqual(timestamp);
    });

    it("creates forming opposition event", () => {
      const timestamp = moment.utc("2024-03-21T12:00:00.000Z");
      const event = service.buildMajorAspectEvent({
        body1: "sun",
        body2: "mars",
        longitudeBody1: 0,
        longitudeBody2: 178,
        phase: "forming",
        timestamp,
      });

      expect(event.summary).toContain("");
      expect(event.summary).toContain("☀️");
      expect(event.summary).toContain("♂️");
      expect(event.summary).toContain("☍");
      expect(event.description).toBe("Sun forming opposite Mars");
      expect(event.tags).toContain("Forming");
      expect(event.tags).toContain("Opposite");
    });

    it("creates dissolving trine event", () => {
      const timestamp = moment.utc("2024-03-21T12:00:00.000Z");
      const event = service.buildMajorAspectEvent({
        body1: "venus",
        body2: "jupiter",
        longitudeBody1: 0,
        longitudeBody2: 122,
        phase: "dissolving",
        timestamp,
      });

      expect(event.summary).toContain("");
      expect(event.summary).toContain("♀️");
      expect(event.summary).toContain("♃");
      expect(event.summary).toContain("△");
      expect(event.description).toBe("Venus dissolving trine Jupiter");
      expect(event.tags).toContain("Dissolving");
      expect(event.tags).toContain("Trine");
      expect(event.tags).toContain("Venus");
      expect(event.tags).toContain("Jupiter");
    });

    it("creates square event", () => {
      const timestamp = moment.utc("2024-03-21T12:00:00.000Z");
      const event = service.buildMajorAspectEvent({
        body1: "mercury",
        body2: "saturn",
        longitudeBody1: 0,
        longitudeBody2: 90,
        phase: "perfective",
        timestamp,
      });

      expect(event.summary).toContain("☿");
      expect(event.summary).toContain("♄");
      expect(event.summary).toContain("□");
      expect(event.description).toBe("Mercury perfective square Saturn");
      expect(event.tags).toContain("Square");
    });

    it("creates sextile event", () => {
      const timestamp = moment.utc("2024-03-21T12:00:00.000Z");
      const event = service.buildMajorAspectEvent({
        body1: "moon",
        body2: "uranus",
        longitudeBody1: 0,
        longitudeBody2: 60,
        phase: "perfective",
        timestamp,
      });

      expect(event.summary).toContain("🌙");
      expect(event.summary).toContain("♅");
      expect(event.summary).toContain("⚹");
      expect(event.description).toBe("Moon perfective sextile Uranus");
      expect(event.tags).toContain("Sextile");
    });

    it("throws error when no major aspect is found", () => {
      const timestamp = moment.utc("2024-03-21T12:00:00.000Z");

      expect(() =>
        service.buildMajorAspectEvent({
          body1: "sun",
          body2: "moon",
          longitudeBody1: 0,
          longitudeBody2: 45,
          phase: "perfective",
          timestamp,
        }),
      ).toThrow("No major aspect found");
    });

    it("handles wrapped longitudes (near 360/0 degrees)", () => {
      const timestamp = moment.utc("2024-03-21T12:00:00.000Z");
      const event = service.buildMajorAspectEvent({
        body1: "sun",
        body2: "moon",
        longitudeBody1: 358,
        longitudeBody2: 2,
        phase: "perfective",
        timestamp,
      });

      expect(event.description).toContain("conjunct");
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MajorAspectEventService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(MajorAspectEventService);
  });

  describe("isAspect", () => {
    it("returns true for conjunction within orb", () => {
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "conjunct",
          longitudeBody1: 0,
          longitudeBody2: 5,
        }),
      ).toBe(true);
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "conjunct",
          longitudeBody1: 100,
          longitudeBody2: 105,
        }),
      ).toBe(true);
    });

    it("returns false for conjunction outside orb", () => {
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "conjunct",
          longitudeBody1: 0,
          longitudeBody2: 10,
        }),
      ).toBe(false);
    });

    it("returns true for opposition within orb", () => {
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "opposite",
          longitudeBody1: 0,
          longitudeBody2: 180,
        }),
      ).toBe(true);
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "opposite",
          longitudeBody1: 0,
          longitudeBody2: 175,
        }),
      ).toBe(true);
    });

    it("returns true for trine within orb", () => {
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "trine",
          longitudeBody1: 0,
          longitudeBody2: 120,
        }),
      ).toBe(true);
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "trine",
          longitudeBody1: 0,
          longitudeBody2: 115,
        }),
      ).toBe(true);
    });

    it("returns true for square within orb", () => {
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "square",
          longitudeBody1: 0,
          longitudeBody2: 90,
        }),
      ).toBe(true);
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "square",
          longitudeBody1: 0,
          longitudeBody2: 85,
        }),
      ).toBe(true);
    });

    it("returns true for sextile within orb", () => {
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "sextile",
          longitudeBody1: 0,
          longitudeBody2: 60,
        }),
      ).toBe(true);
      expect(
        aspectsUtilitiesService.isAspect({
          aspect: "sextile",
          longitudeBody1: 0,
          longitudeBody2: 57,
        }),
      ).toBe(true);
    });
  });

  describe("getMajorAspect", () => {
    it("returns conjunct for bodies at same longitude", () => {
      expect(
        service.getMajorAspect({ longitudeBody1: 45, longitudeBody2: 45 }),
      ).toBe("conjunct");
    });

    it("returns conjunct for bodies within conjunction orb", () => {
      expect(
        service.getMajorAspect({ longitudeBody1: 45, longitudeBody2: 50 }),
      ).toBe("conjunct");
    });

    it("returns opposite for bodies 180° apart", () => {
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 180 }),
      ).toBe("opposite");
    });

    it("returns trine for bodies 120° apart", () => {
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 120 }),
      ).toBe("trine");
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 240 }),
      ).toBe("trine");
    });

    it("returns square for bodies 90° apart", () => {
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 90 }),
      ).toBe("square");
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 270 }),
      ).toBe("square");
    });

    it("returns sextile for bodies 60° apart", () => {
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 60 }),
      ).toBe("sextile");
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 300 }),
      ).toBe("sextile");
    });

    it("returns null when no major aspect is within orb", () => {
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 25 }),
      ).toBeNull();
      expect(
        service.getMajorAspect({ longitudeBody1: 0, longitudeBody2: 150 }),
      ).toBeNull();
    });

    it("handles wrapping around 360°", () => {
      expect(
        service.getMajorAspect({ longitudeBody1: 357, longitudeBody2: 2 }),
      ).toBe("conjunct");
    });
  });
});
