import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { useDisplaySky } from "../use-display-sky/use-display-sky";

import { useSkyfieldDisplay } from "./use-skyfield-display";

describe(useSkyfieldDisplay, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ isBackdrop: false, sky: useDisplaySky() }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      items: expect.any(Array),
      onPick: expect.any(Function),
      picked: expect.any(Array),
    });
  });

  it.each([
    [
      "table",
      [
        "Backdrop",
        "Projection",
        "Stars",
        "Ecliptic",
        "Sky colors",
        "Default skyfield",
      ],
    ],
    ["skyfield", ["Pole", "Stars", "Ecliptic", "Info cards", "Sky colors"]],
  ])(
    "lists the parts of the sky under Skyfield in the %s layout, the constellations last under a heading",
    async (layout, labels) => {
      const { wrapper } = await createSearchWrapper({ layout });
      const { result } = renderHook(
        () =>
          useSkyfieldDisplay({
            isBackdrop: layout !== "skyfield",
            sky: useDisplaySky(),
          }),
        { wrapper },
      );
      const [section, ...others] = result.current.items;
      const rows = section?.children ?? [];

      expect(others).toHaveLength(0);
      expect(section?.label).toBe("Skyfield");
      expect(
        rows.filter(({ header }) => !header).map(({ label }) => label),
      ).toStrictEqual(labels);
      expect(
        rows.slice(labels.length).map(({ header, label }) => [header, label]),
      ).toStrictEqual(
        [
          "Zodiac",
          "Northern sky",
          "Equatorial sky",
          "Southern sky",
          "South polar",
          "Lines",
          "Boundaries",
        ].map((label) => ["Constellations", label]),
      );
    },
  );

  it.each(["azimuthalEquidistant", "equirectangular"])(
    "gives every row an icon and opens nothing past the third column with a %s map",
    async (projection) => {
      for (const isBackdrop of [true, false]) {
        const { wrapper } = await createSearchWrapper({
          "skyfield.projection": projection,
        });
        const { result } = renderHook(
          () => useSkyfieldDisplay({ isBackdrop, sky: useDisplaySky() }),
          { wrapper },
        );
        const second = result.current.items.flatMap(
          ({ children = [] }) => children,
        );
        const third = second.flatMap(({ children = [] }) => children);

        expect(second.filter(({ icon }) => !icon)).toStrictEqual([]);

        expect(third.length).toBeGreaterThan(88);
        expect(third.filter(({ children }) => children)).toStrictEqual([]);
      }
    },
  );

  it.each([
    ["table", undefined, "On"],
    ["table", "off", "Off"],
    // The layout is the sky itself, whatever a backdrop would do.
    ["skyfield", "off", "On"],
  ])(
    "says whether the %s layout has a sky, with the link's at %s",
    async (layout, skyfield, trailing) => {
      const { wrapper } = await createSearchWrapper({ layout, skyfield });
      const { result } = renderHook(
        () =>
          useSkyfieldDisplay({
            isBackdrop: layout !== "skyfield",
            sky: useDisplaySky(),
          }),
        { wrapper },
      );

      expect(result.current.items[0]?.trailing).toBe(trailing);
    },
  );

  it("writes each row ticked and cleared to the link", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
    });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ isBackdrop: false, sky: useDisplaySky() }),
      { wrapper },
    );
    const pick = async (value: string): Promise<void> => {
      await act(async () => {
        result.current.onPick([value]);
        await Promise.resolve();
      });
    };
    const toggles = [
      ["sky:stars", "skyfield.stars", false],
      ["sky:ecliptic", "skyfield.ecliptic", false],
      ["signs:pie", "skyfield.signPie", true],
    ] as const;

    for (const [row, key, written] of toggles) {
      await pick(row);

      expect(getSearch()[key]).toBe(written);

      await pick(row);

      expect(getSearch()[key]).toBeUndefined();
    }
  });

  it("turns a constellation branch's figures together, writing the compact list", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
    });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ isBackdrop: false, sky: useDisplaySky() }),
      { wrapper },
    );
    const pick = async (value: string): Promise<void> => {
      await act(async () => {
        result.current.onPick([value]);
        await Promise.resolve();
      });
    };

    const regions = ["northern", "equatorial", "southern", "south-polar"];

    expect(result.current.picked).toContain("branch:constellations-zodiac");

    for (const region of regions) {
      expect(result.current.picked).toContain(
        `branch:constellations-${region}`,
      );

      await pick(`branch:constellations-${region}`);

      expect(result.current.picked).not.toContain(
        `branch:constellations-${region}`,
      );
    }

    expect(getSearch()["skyfield.constellations"]).toBe("zodiac");

    await pick("branch:constellations-zodiac");

    expect(getSearch()["skyfield.constellations"]).toBe("none");

    await pick("constellation:Boötes");
    await pick("constellation:Ursa Major");

    expect(getSearch()["skyfield.constellations"]).toBe("bootes,ursa_major");
    expect(result.current.picked).toContain("constellation:Boötes");

    // Some drawn already, so the box adds the rest.
    await pick("branch:constellations-northern");

    expect(result.current.picked).toContain("branch:constellations-northern");
    expect(result.current.picked).toHaveLength(
      new Set(result.current.picked).size,
    );
  });
});
