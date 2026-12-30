import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldGeometry } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { parseSkyfieldTarget } from "../../skyfield-target.utilities";

import { useSkyfieldTargetLinks } from "./use-skyfield-target-links";

const {
  listTargetBodySlugs,
  mergeSkyfieldChange,
  nameSkyfieldTarget,
  toLayoutViewSearch,
  toProjectionSearch,
} = renderHook(() => useSkyfieldTargetLinks()).result.current;
const { toPoseSearch } = renderHook(() => useSkyfieldGeometry()).result.current;

const pose = {
  altitudeDegrees: 20,
  longitudeDegrees: 10,
  projection: "stereographic",
  zoom: 2,
} as const;

describe(useSkyfieldTargetLinks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldTargetLinks());

    expect(result.current).toStrictEqual({
      formatSkyfieldTarget: expect.any(Function) as unknown,
      listTargetBodySlugs: expect.any(Function) as unknown,
      mergeSkyfieldChange: expect.any(Function) as unknown,
      nameSkyfieldTarget: expect.any(Function) as unknown,
      toLayoutViewSearch: expect.any(Function) as unknown,
      toProjectionSearch: expect.any(Function) as unknown,
      toTargetSearch: expect.any(Function) as unknown,
    });
  });

  describe(listTargetBodySlugs, () => {
    it.each([
      [{ kind: "body", slug: "mars" }, ["mars"]],
      [
        { bodySlugs: ["mars", "venus"], kind: "aspect", slug: "opposite" },
        ["mars", "venus"],
      ],
      [{ kind: "eclipse", slug: "lunar" }, ["sun", "moon"]],
      [{ kind: "sign", slug: "leo" }, []],
      [undefined, []],
    ] as const)("lists the bodies of %o", (target, slugs) => {
      expect(listTargetBodySlugs(target)).toStrictEqual(slugs);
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

  describe(toProjectionSearch, () => {
    it.each([
      ["gnomonic", "orthographic"],
      ["equirectangular", "mercator"],
      ["mollweide", "hammer"],
      [undefined, "gnomonic"],
    ] as const)("keeps the altitude from %s to %s", (from, to) => {
      expect(toProjectionSearch(from, to)).toStrictEqual({
        "skyfield.projection": to,
      });
    });

    it.each([
      [undefined, "mercator"],
      ["mercator", "hammer"],
      ["hammer", "orthographic"],
    ] as const)(
      "drops the altitude, which means another thing, from %s to %s",
      (from, to) => {
        expect(toProjectionSearch(from, to)).toStrictEqual({
          "skyfield.altBottom": undefined,
          "skyfield.projection": to,
        });
      },
    );

    it("removes the key for the default projection", () => {
      expect(toProjectionSearch("gnomonic", "stereographic")).toStrictEqual({
        "skyfield.projection": undefined,
      });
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

  describe("mergeSkyfieldChange", () => {
    const focused = { layout: "skyfield", "skyfield.focus": "body:mars" };

    it("releases the focus on a pan, keeping the view", () => {
      expect(
        mergeSkyfieldChange({
          next: { "skyfield.lon": 15 },
          previous: focused,
          released: toPoseSearch(pose),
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
        mergeSkyfieldChange({
          next: { "skyfield.altBottom": 5 },
          previous: focused,
          released: undefined,
        }),
      ).toStrictEqual({
        layout: "skyfield",
        "skyfield.altBottom": 5,
        "skyfield.focus": undefined,
      });
    });

    it("keeps the focus on a zoom", () => {
      expect(
        mergeSkyfieldChange({
          next: { "skyfield.vFov": 60 },
          previous: focused,
          released: toPoseSearch(pose),
        }),
      ).toStrictEqual({
        ...focused,
        "skyfield.vFov": 60,
      });
    });

    it("writes the default zoom while focused", () => {
      expect(
        mergeSkyfieldChange({
          next: { "skyfield.vFov": undefined },
          previous: focused,
          released: toPoseSearch(pose),
        }),
      ).toStrictEqual({
        ...focused,
        "skyfield.vFov": 90,
      });
    });

    it("keeps the focus on any other change", () => {
      expect(
        mergeSkyfieldChange({
          next: { "skyfield.stars": false },
          previous: focused,
          released: toPoseSearch(pose),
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
        mergeSkyfieldChange({
          next,
          previous: focused,
          released: toPoseSearch(pose),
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
        mergeSkyfieldChange({ next, previous, released: toPoseSearch(pose) }),
      ).toStrictEqual({
        ...previous,
        ...next,
      });
    });
  });
});
