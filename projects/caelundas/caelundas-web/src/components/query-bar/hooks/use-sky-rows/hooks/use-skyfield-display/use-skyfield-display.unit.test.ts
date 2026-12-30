import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { CONSTELLATIONS } from "../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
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

  it("folds Stars, Constellations, Ecliptic, Info cards, and styling into Skyfield Display without a Zodiac folder", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ isBackdrop: false, sky: useDisplaySky() }),
      { wrapper },
    );
    const [stars, constellations, ecliptic] = result.current.items;

    expect(result.current.items.map((item) => item.label)).toStrictEqual([
      "Stars",
      "Constellations",
      "Ecliptic",
      "Info cards",
      "Sky colors",
    ]);
    expect(stars).toMatchObject({ checkable: true, value: "sky:stars" });
    expect(stars?.children?.map((child) => child.value)).not.toContain(
      "sky:stars",
    );
    expect(ecliptic).toMatchObject({ checkable: true, value: "sky:ecliptic" });
    expect(ecliptic?.children?.map((child) => child.value)).not.toContain(
      "sky:ecliptic",
    );
    expect(constellations?.children?.map((child) => child.value)).toStrictEqual(
      [
        "branch:constellations-zodiac",
        "branch:constellations-other",
        "sky:lines",
        "skyfield.lineColor",
        "skyfield.lineOpacity",
        "skyfield.lineWidth",
        "sky:boundaries",
        "skyfield.boundaryColor",
        "skyfield.boundaryOpacity",
        "skyfield.boundaryWidth",
      ],
    );
  });

  it("puts the same rows, less the info cards, after the backdrop's own in one branch", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "table" });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ isBackdrop: true, sky: useDisplaySky() }),
      { wrapper },
    );

    expect(result.current.items).toHaveLength(1);
    expect(
      result.current.items[0]?.children?.map((child) => child.label),
    ).toStrictEqual([
      "Show the skyfield",
      "Default skyfield",
      "Opacity",
      "Star drift speed",
      "Longitude",
      "Zoom",
      "Stars",
      "Constellations",
      "Ecliptic",
      "Sky colors",
    ]);
  });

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

    expect(result.current.picked).toContain("branch:constellations-zodiac");
    // Boundaries are off, so not everything beneath the top box is ticked.
    expect(result.current.picked).not.toContain("branch:lines-constellations");

    await pick("branch:constellations-other");

    expect(getSearch()["skyfield.constellations"]).toBe("zodiac");

    await pick("branch:constellations-zodiac");

    expect(getSearch()["skyfield.constellations"]).toBe("none");

    await pick("constellation:Boötes");
    await pick("constellation:Ursa Major");

    expect(getSearch()["skyfield.constellations"]).toBe("bootes,ursa_major");
    expect(result.current.picked).toContain("constellation:Boötes");

    await pick("branch:lines-constellations");

    expect(getSearch()["skyfield.constellations"]).toBeUndefined();
    expect(result.current.picked).toHaveLength(
      new Set(result.current.picked).size,
    );
    expect(
      CONSTELLATIONS.every((entry) =>
        result.current.picked.includes(`constellation:${entry.name}`),
      ),
    ).toBe(true);
  });

  it("turns the boundaries on from the top box once every figure is drawn, then clears the figures first", async () => {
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

    await pick("branch:lines-constellations");

    expect(getSearch()["skyfield.boundaries"]).toBe(true);
    expect(result.current.picked).toContain("branch:lines-constellations");

    await pick("branch:lines-constellations");

    expect(getSearch()["skyfield.constellations"]).toBe("none");
  });
});
