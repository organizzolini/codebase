import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldGeometry } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { parseSkyfieldTarget } from "../../skyfield-target.utilities";

import { useSkyfieldTargetLinks } from "./use-skyfield-target-links";

const {
  mergeSkyfieldChange,
  nameSkyfieldTarget,
  toLayoutViewSearch,
  toPoseSearch,
} = renderHook(() => useSkyfieldTargetLinks()).result.current;

const tools = renderHook(() => useSkyfieldGeometry()).result.current;

const pose = { altitudeDegrees: 20, longitudeDegrees: 10, zoom: 2 };

describe(useSkyfieldTargetLinks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldTargetLinks());

    expect(result.current).toStrictEqual({
      formatSkyfieldTarget: expect.any(Function) as unknown,
      mergeSkyfieldChange: expect.any(Function) as unknown,
      nameSkyfieldTarget: expect.any(Function) as unknown,
      toLayoutViewSearch: expect.any(Function) as unknown,
      toPoseSearch: expect.any(Function) as unknown,
      toTargetSearch: expect.any(Function) as unknown,
    });
  });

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

  describe("toPoseSearch", () => {
    it("writes a pose as link keys", () => {
      expect(toPoseSearch(tools, pose)).toStrictEqual({
        "skyfield.altBottom": -25,
        "skyfield.lon": 10,
        "skyfield.vFov": 45,
      });
    });

    it("leaves a default out of the link", () => {
      expect(
        toPoseSearch(tools, {
          altitudeDegrees: 45,
          longitudeDegrees: -74,
          zoom: 1,
        }),
      ).toStrictEqual({
        "skyfield.altBottom": undefined,
        "skyfield.lon": undefined,
        "skyfield.vFov": undefined,
      });
    });
  });

  describe("mergeSkyfieldChange", () => {
    const focused = { layout: "skyfield", "skyfield.focus": "body:mars" };

    it("releases the focus on a pan, keeping the view", () => {
      expect(
        mergeSkyfieldChange(tools, {
          next: { "skyfield.lon": 15 },
          pose,
          previous: focused,
        }),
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
        mergeSkyfieldChange(tools, {
          next: { "skyfield.altBottom": 5 },
          pose: undefined,
          previous: focused,
        }),
      ).toStrictEqual({
        layout: "skyfield",
        "skyfield.altBottom": 5,
        "skyfield.focus": undefined,
      });
    });

    it("keeps the focus on a zoom", () => {
      expect(
        mergeSkyfieldChange(tools, {
          next: { "skyfield.vFov": 60 },
          pose,
          previous: focused,
        }),
      ).toStrictEqual({
        ...focused,
        "skyfield.vFov": 60,
      });
    });

    it("writes the default zoom while focused", () => {
      expect(
        mergeSkyfieldChange(tools, {
          next: { "skyfield.vFov": undefined },
          pose,
          previous: focused,
        }),
      ).toStrictEqual({
        ...focused,
        "skyfield.vFov": 90,
      });
    });

    it("keeps the focus on any other change", () => {
      expect(
        mergeSkyfieldChange(tools, {
          next: { "skyfield.stars": false },
          pose,
          previous: focused,
        }),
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

      expect(
        mergeSkyfieldChange(tools, {
          next,
          pose,
          previous: focused,
        }),
      ).toStrictEqual({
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

      expect(
        mergeSkyfieldChange(tools, { next, pose, previous }),
      ).toStrictEqual({
        ...previous,
        ...next,
      });
    });
  });
});
