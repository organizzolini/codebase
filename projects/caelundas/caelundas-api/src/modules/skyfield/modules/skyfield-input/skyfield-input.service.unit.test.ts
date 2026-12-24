import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldInputService } from "./skyfield-input.service";

describe(SkyfieldInputService, () => {
  let service: SkyfieldInputService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldInputService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldInputService);

    expect(instance).toBeInstanceOf(SkyfieldInputService);
  });

  describe("parse", () => {
    it("fills what a query leaves out", () => {
      const { time, ...parsed } = service.parse({});

      expect(parsed).toStrictEqual({
        bodies: [],
        constellations: ["zodiac"],
        faintestMagnitude: 6.5,
        longitudeDegrees: -74,
        showStars: true,
        signPie: false,
        signs: [],
        wheel: [],
      });
      expect(Math.abs(Date.now() - time.getTime())).toBeLessThan(120_000);
    });

    it("floors the time to the minute", () => {
      expect(
        service.parse({ time: new Date("2026-03-20T04:30:58.500Z") }).time,
      ).toStrictEqual(new Date("2026-03-20T04:30:00Z"));
    });

    it("reads names the way a link writes them, once each and in order", () => {
      expect(
        service.parse({
          constellations: [
            "Ursa Major",
            " corona-borealis ",
            "Boötes",
            "",
            "ursa_major",
          ],
        }).constellations,
      ).toStrictEqual(["bootes", "corona_borealis", "ursa_major"]);
    });

    it("reads none as nothing at all", () => {
      expect(
        service.parse({
          bodies: ["sun", "none"],
          constellations: ["zodiac", "none"],
          signs: ["aries", "none"],
        }),
      ).toMatchObject({ bodies: [], constellations: [], signs: [] });
    });

    it.each([
      [{ faintestMagnitude: 13 }, "faintestMagnitude"],
      [{ longitudeDegrees: 361 }, "longitudeDegrees"],
      [{ time: new Date(Number.NaN) }, "time"],
    ])("rejects %j", (input, field) => {
      expect(() => service.parse(input)).toThrow(field);
    });
  });

  describe("selectConstellations", () => {
    const constellations = [
      { designation: "UMa", isZodiac: false, name: "Ursa Major" },
      { designation: "Sco", isZodiac: true, name: "Scorpius" },
    ];

    it.each([
      [["all"], ["UMa", "Sco"]],
      [["zodiac"], ["Sco"]],
      [["ursa_major"], ["UMa"]],
      [
        ["zodiac", "ursa_major"],
        ["UMa", "Sco"],
      ],
      [[], []],
    ])("answers %j with %j", (slugs, designations) => {
      expect(service.selectConstellations(constellations, slugs)).toStrictEqual(
        designations,
      );
    });
  });
});
