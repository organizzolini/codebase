import { describe, expect, it } from "vitest";

import {
  formatSkyfieldTarget,
  mergeSkyfieldChange,
  nameSkyfieldTarget,
  parseSkyfieldTarget,
  toLayoutViewSearch,
  toPoseSearch,
} from "./skyfield-target.utilities";

const pose = { altitudeDegrees: 20, longitudeDegrees: 10, zoom: 2 };

describe("skyfield-target.utilities", () => {
  describe(toLayoutViewSearch, () => {
    const view = {
      "skyfield.altBottom": undefined,
      "skyfield.lon": undefined,
      "skyfield.vFov": undefined,
    };

    it.each([
      ["frames the whole ecliptic", "calendar-month", "skyfield", "sky:whole"],
      ["frames the whole ecliptic", undefined, "skyfield", "sky:whole"],
      [
        "goes back to the default drift",
        "skyfield",
        "calendar-week",
        undefined,
      ],
      ["goes back to the default drift", "skyfield", undefined, undefined],
    ])("%s from %s to %s", (_, from, to, focus) => {
      expect(toLayoutViewSearch(from, to)).toStrictEqual({
        ...view,
        "skyfield.focus": focus,
      });
    });

    it.each([
      ["calendar-month", "calendar-week"],
      ["skyfield", "skyfield"],
    ])("leaves the view alone from %s to %s", (from, to) => {
      expect(toLayoutViewSearch(from, to)).toStrictEqual({});
    });
  });

  describe(parseSkyfieldTarget, () => {
    it.each([
      "body:mars",
      "sign:leo",
      "constellation:ursa_major",
      "star:32349",
      "aspect:trine:mars:venus",
      "aspect:grand_trine:jupiter:mars:venus",
      "aspect:3_body:jupiter:mars:venus",
      "eclipse:solar",
      "eclipse:lunar",
      "division:beltane",
      "division:spring",
      "season:spring",
      "apsis:perihelion",
      "apsis:aphelion",
      "sky:whole",
    ])("round-trips %s", (value) => {
      const target = parseSkyfieldTarget(value);

      expect(target && formatSkyfieldTarget(target)).toBe(value);
    });

    it("orders an aspect's bodies", () => {
      expect(parseSkyfieldTarget("aspect:trine:venus:mars")).toStrictEqual({
        bodySlugs: ["mars", "venus"],
        kind: "aspect",
        slug: "trine",
      });
    });

    it.each([
      undefined,
      90,
      "",
      "body:",
      "body:vulcan",
      "body:mars:venus",
      "star:0",
      "star:abc",
      "star:1.5",
      "aspect:trine:mars",
      "aspect:trine:mars:mars",
      "aspect:trine:jupiter:mars:venus",
      "aspect:grand_trine:mars:venus",
      "aspect:grand_trine:mars:venus:vulcan",
      "aspect:vibes:mars:venus",
      "season:beltane",
      "planet:mars",
    ])("rejects %s", (value) => {
      expect(parseSkyfieldTarget(value)).toBeUndefined();
    });
  });

  describe(nameSkyfieldTarget, () => {
    it.each([
      ["aspect:3_body:jupiter:mars:venus", "3-Body Stellium"],
      ["aspect:12_body:jupiter:mars:venus", "12-Body Stellium"],
      ["body:mars", "Mars"],
      ["sign:leo", "Leo"],
      ["constellation:ursa_major", "Ursa Major"],
      ["constellation:bootes", "Boötes"],
      ["star:12345", "HIP 12345"],
      ["aspect:trine:mars:venus", "Mars trine Venus"],
      ["aspect:grand_trine:jupiter:mars:venus", "Grand Trine"],
      ["eclipse:solar", "Solar Eclipse"],
      ["division:spring", "Vernal Equinox"],
      ["season:spring", "Spring"],
      ["apsis:perihelion", "Perihelion"],
      ["sky:whole", "Whole sky"],
    ])("names %s", (value, name) => {
      const target = parseSkyfieldTarget(value);

      expect(target && nameSkyfieldTarget(target)).toBe(name);
    });
  });

  it("names a star as the API does, and by number without a name", () => {
    const sirius = { hipparcosNumber: 32_349, kind: "star" } as const;

    expect(nameSkyfieldTarget(sirius, "Sirius")).toBe("Sirius");
    expect(nameSkyfieldTarget(sirius, null)).toBe("HIP 32349");
  });

  describe(toPoseSearch, () => {
    it("writes a pose as link keys", () => {
      expect(toPoseSearch(pose)).toStrictEqual({
        "skyfield.altBottom": -25,
        "skyfield.lon": 10,
        "skyfield.vFov": 45,
      });
    });

    it("leaves a default out of the link", () => {
      expect(
        toPoseSearch({ altitudeDegrees: 45, longitudeDegrees: -74, zoom: 1 }),
      ).toStrictEqual({
        "skyfield.altBottom": undefined,
        "skyfield.lon": undefined,
        "skyfield.vFov": undefined,
      });
    });
  });

  describe(mergeSkyfieldChange, () => {
    const focused = { layout: "skyfield", "skyfield.focus": "body:mars" };

    it("releases the focus on a pan, keeping the view", () => {
      expect(
        mergeSkyfieldChange(focused, { "skyfield.lon": 15 }, pose),
      ).toStrictEqual({
        layout: "skyfield",
        "skyfield.altBottom": -25,
        "skyfield.focus": undefined,
        "skyfield.lon": 15,
        "skyfield.vFov": 45,
      });
    });

    it("releases the focus on a pan with no pose to keep", () => {
      expect(
        mergeSkyfieldChange(focused, { "skyfield.altBottom": 5 }, undefined),
      ).toStrictEqual({
        layout: "skyfield",
        "skyfield.altBottom": 5,
        "skyfield.focus": undefined,
      });
    });

    it("keeps the focus on a zoom", () => {
      expect(
        mergeSkyfieldChange(focused, { "skyfield.vFov": 60 }, pose),
      ).toStrictEqual({
        ...focused,
        "skyfield.vFov": 60,
      });
    });

    it("writes the default zoom while focused", () => {
      expect(
        mergeSkyfieldChange(focused, { "skyfield.vFov": undefined }, pose),
      ).toStrictEqual({
        ...focused,
        "skyfield.vFov": 90,
      });
    });

    it("keeps the focus on any other change", () => {
      expect(
        mergeSkyfieldChange(focused, { "skyfield.stars": false }, pose),
      ).toStrictEqual({
        ...focused,
        "skyfield.stars": false,
      });
    });

    it("applies a change that sets the focus as given", () => {
      const next = {
        "skyfield.focus": "sign:leo",
        "skyfield.lon": undefined,
        "skyfield.vFov": undefined,
      };

      expect(mergeSkyfieldChange(focused, next, pose)).toStrictEqual({
        layout: "skyfield",
        ...next,
      });
    });

    it.each([
      { layout: "skyfield" },
      { layout: "skyfield", "skyfield.focus": "planet:mars" },
      { layout: "calendar-month", "skyfield.focus": "body:mars" },
      { "skyfield.focus": "body:mars" },
    ])("merges plainly over %o", (previous) => {
      const next = { "skyfield.lon": 15, "skyfield.vFov": undefined };

      expect(mergeSkyfieldChange(previous, next, pose)).toStrictEqual({
        ...previous,
        ...next,
      });
    });
  });
});
