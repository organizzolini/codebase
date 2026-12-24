import { constants } from "sweph";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisUnavailableError } from "../../ephemeris.constants";

import {
  maximumSpeedByBody,
  maximumSpeedFromSunByBody,
} from "./ephemeris-bodies.constants";
import { EphemerisConstantsService } from "./ephemeris-constants.service";
import { bodies } from "./symbol-ephemeris.constants";

describe(EphemerisConstantsService, () => {
  let service: EphemerisConstantsService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(EphemerisConstantsService);

    service = instance;
  });

  describe("isHorizonBody", () => {
    it("returns true for the Sun and the Moon", () => {
      expect(service.isHorizonBody("sun")).toBe(true);
      expect(service.isHorizonBody("moon")).toBe(true);
    });

    it("returns false for other bodies", () => {
      expect(service.isHorizonBody("mars")).toBe(false);
      expect(service.isHorizonBody("north lunar node")).toBe(false);
    });
  });

  describe("bodyDisplayName", () => {
    it("names a body in start case", () => {
      expect(service.bodyDisplayName("north lunar node")).toBe(
        "North Lunar Node",
      );
      expect(service.bodyDisplayName("moon")).toBe("Moon");
    });
  });

  describe("bodyFromDisplayName", () => {
    it("inverts bodyDisplayName for every body", () => {
      for (const body of bodies) {
        expect(service.bodyFromDisplayName(service.bodyDisplayName(body))).toBe(
          body,
        );
      }
    });

    it("returns undefined for anything but a canonical display name", () => {
      expect(service.bodyFromDisplayName("North lunar node")).toBeUndefined();
      expect(service.bodyFromDisplayName("Forming")).toBeUndefined();
    });
  });

  describe("celestial name guards", () => {
    it("recognizes valid celestial keys", () => {
      expect(service.isBody("sun")).toBe(true);
      expect(service.isDecan("1")).toBe(true);
      expect(service.isLunarPhase("full")).toBe(true);
      expect(service.isSign("aries")).toBe(true);
    });

    it("rejects invalid celestial keys", () => {
      expect(service.isBody("not-a-body")).toBe(false);
      expect(service.isDecan("4")).toBe(false);
      expect(service.isLunarPhase("not-a-phase")).toBe(false);
      expect(service.isSign("not-a-sign")).toBe(false);
    });
  });

  describe("isCalculatedPoint", () => {
    it("returns true for calculated points", () => {
      expect(service.isCalculatedPoint("north lunar node")).toBe(true);
      expect(service.isCalculatedPoint("south lunar node")).toBe(true);
      expect(service.isCalculatedPoint("lunar perigee")).toBe(true);
    });

    it("returns false for other bodies", () => {
      expect(service.isCalculatedPoint("sun")).toBe(false);
      expect(service.isCalculatedPoint("moon")).toBe(false);
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EphemerisConstantsService);

    expect(instance).toBeInstanceOf(EphemerisConstantsService);
  });

  describe("getSwissEphemerisConstantForBody", () => {
    it("returns a constant for a planet", () => {
      expect(typeof service.getSwissEphemerisConstantForBody("sun")).toBe(
        "number",
      );
    });

    it("returns a constant for an asteroid", () => {
      expect(typeof service.getSwissEphemerisConstantForBody("ceres")).toBe(
        "number",
      );
    });

    it("throws when no constant is configured", () => {
      expect(() =>
        service.getSwissEphemerisConstantForBody("halley" as never),
      ).toThrow('No Swiss Ephemeris constant for body "halley"');
    });
  });

  describe("assertSwissEphemerisResult", () => {
    const subject = { body: "mars", tool: "calc" };

    it("accepts a calc result computed from the Swiss Ephemeris files", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "", flag: constants.SEFLG_SWIEPH | constants.SEFLG_SPEED },
          subject,
        );
      }).not.toThrow();
    });

    it("accepts a pheno_ut result, whose flag is the ephemeris alone", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "", flag: constants.SEFLG_SWIEPH },
          { body: "moon", tool: "pheno_ut" },
        );
      }).not.toThrow();
    });

    it("throws the library's error when the call failed", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "boom", flag: -1 },
          subject,
        );
      }).toThrow("calc failed for mars: boom");
    });

    it("does not mistake a failure for a fallback", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "boom", flag: -1 },
          subject,
        );
      }).not.toThrow(EphemerisUnavailableError);
    });

    it("throws when the built-in Moshier ephemeris answered a calc", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          {
            error:
              "SwissEph file 'sepl_18.se1' not found\nusing Moshier eph.; ",
            flag: constants.SEFLG_MOSEPH | constants.SEFLG_SPEED,
          },
          subject,
        );
      }).toThrow(EphemerisUnavailableError);
    });

    it("throws when the built-in Moshier ephemeris answered a pheno_ut", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "", flag: constants.SEFLG_MOSEPH },
          { body: "moon", tool: "pheno_ut" },
        );
      }).toThrow("pheno_ut for moon did not use the Swiss Ephemeris files");
    });
  });

  describe("minor planet constants", () => {
    it.each([
      ["astraea", 10_005],
      ["haumea", constants.SE_AST_OFFSET + 136_108],
      ["hebe", 10_006],
      ["hygiea", 10_010],
      ["ixion", constants.SE_AST_OFFSET + 28_978],
      ["nessus", constants.SE_AST_OFFSET + 7066],
      ["typhon", constants.SE_AST_OFFSET + 42_355],
      ["quaoar", constants.SE_AST_OFFSET + 50_000],
      ["sedna", constants.SE_AST_OFFSET + 90_377],
      ["orcus", constants.SE_AST_OFFSET + 90_482],
      ["eris", constants.SE_AST_OFFSET + 136_199],
      ["makemake", constants.SE_AST_OFFSET + 136_472],
      ["gonggong", constants.SE_AST_OFFSET + 225_088],
    ])("gives %s its numbered minor planet's identifier", (body, expected) => {
      expect(
        service.getSwissEphemerisConstantForBody(
          body as Parameters<
            typeof service.getSwissEphemerisConstantForBody
          >[0],
        ),
      ).toBe(expected);
    });

    it("gives Pholus the Swiss Ephemeris centaur constant", () => {
      expect(service.getSwissEphemerisConstantForBody("pholus")).toBe(
        constants.SE_PHOLUS,
      );
    });

    it("accepts all fourteen minor planets as bodies", () => {
      for (const body of [
        "astraea",
        "eris",
        "gonggong",
        "haumea",
        "hebe",
        "hygiea",
        "ixion",
        "makemake",
        "nessus",
        "orcus",
        "pholus",
        "quaoar",
        "sedna",
        "typhon",
      ]) {
        expect(service.isBody(body)).toBe(true);
      }
    });
  });
  describe("analytical lunar points", () => {
    const analyticalFlag = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;

    it.each([
      "mean lunar node",
      "interpolated lunar apogee",
      "interpolated lunar perigee",
    ])("accepts the analytical answer for %s", (body) => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "", flag: analyticalFlag },
          { body, tool: "calc" },
        );
      }).not.toThrow();
    });

    it.each(["mars", "ceres", "eris", "lilith", "north lunar node"])(
      "still refuses the built-in ephemeris for %s",
      (body) => {
        expect(() => {
          service.assertSwissEphemerisResult(
            { error: "", flag: analyticalFlag },
            { body, tool: "calc" },
          );
        }).toThrow(EphemerisUnavailableError);
      },
    );

    it("still reports a failed analytical call", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "boom", flag: -1 },
          { body: "mean lunar node", tool: "calc" },
        );
      }).toThrow("calc failed for mean lunar node: boom");
    });
  });

  describe("getMaximumRelativeSpeed", () => {
    it("adds two bodies' top speeds", () => {
      expect(service.getMaximumRelativeSpeed("moon", "mars")).toBe(
        maximumSpeedByBody.moon + maximumSpeedByBody.mars,
      );
    });

    it("takes the speed against the Sun when it is known, in either order", () => {
      expect(service.getMaximumRelativeSpeed("sun", "venus empty focus")).toBe(
        maximumSpeedFromSunByBody["venus empty focus"],
      );
      expect(service.getMaximumRelativeSpeed("venus empty focus", "sun")).toBe(
        maximumSpeedFromSunByBody["venus empty focus"],
      );
    });
  });

  describe("calculated points", () => {
    const nodeCount = 61;

    it("tracks 91 bodies, 61 of them calculated points", () => {
      expect(bodies).toHaveLength(91);
      expect(
        bodies.filter((body) => service.isCalculatedPoint(body)),
      ).toHaveLength(nodeCount);
    });

    it.each([
      "mean lunar node",
      "earth perihelion",
      "mercury north node",
      "pluto empty focus",
      "galactic center",
      "crab nebula",
    ])("treats %s as a calculated point", (body) => {
      expect(service.isBody(body)).toBe(true);
      expect(service.isCalculatedPoint(body)).toBe(true);
    });
  });
});
