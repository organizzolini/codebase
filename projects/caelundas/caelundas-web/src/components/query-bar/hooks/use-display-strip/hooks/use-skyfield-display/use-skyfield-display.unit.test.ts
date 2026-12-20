import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { CONSTELLATIONS } from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { useDisplaySky } from "../use-display-sky/use-display-sky";

import { useSkyfieldDisplay } from "./use-skyfield-display";

describe(useSkyfieldDisplay, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ sky: useDisplaySky(true) }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      display: expect.objectContaining({
        facets: [],
        names: [],
        title: "Display",
      }) as unknown,
    });
  });

  it("folds Stars, Constellations, Ecliptic, Info cards, and styling into Skyfield Display without a Zodiac folder", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
    });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ sky: useDisplaySky(true) }),
      { wrapper },
    );

    expect(
      result.current.display.menu.items.map((item) => item.label),
    ).toStrictEqual([
      "Stars",
      "Constellations",
      "Ecliptic",
      "Info cards",
      "Constellation lines",
      "Sky colors",
    ]);

    // Toggle Stars off, then back on
    await act(async () => {
      result.current.display.menu.onValueChange(
        result.current.display.menu.value.filter(
          (entry) => entry !== "sky:stars",
        ),
      );
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.stars"]).toBe(false);

    await act(async () => {
      result.current.display.menu.onValueChange([
        ...result.current.display.menu.value,
        "sky:stars",
      ]);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.stars"]).toBeUndefined();

    // Toggle Pie divisions under Ecliptic on and off
    await act(async () => {
      result.current.display.menu.onValueChange([
        ...result.current.display.menu.value,
        "signs:pie",
      ]);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.signPie"]).toBe(true);

    await act(async () => {
      result.current.display.menu.onValueChange(
        result.current.display.menu.value.filter(
          (entry) => entry !== "signs:pie",
        ),
      );
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.signPie"]).toBeUndefined();

    // Compact constellation sets: zodiac, none, custom slug, and back to all
    const nonConstellations = result.current.display.menu.value.filter(
      (entry) => !entry.startsWith("constellation:"),
    );
    const zodiac = CONSTELLATIONS.filter((entry) => entry.zodiac).map(
      (entry) => `constellation:${entry.name}`,
    );

    await act(async () => {
      result.current.display.menu.onValueChange([
        ...zodiac,
        ...nonConstellations,
      ]);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.constellations"]).toBe("zodiac");

    await act(async () => {
      result.current.display.menu.onValueChange(nonConstellations);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.constellations"]).toBe("none");

    await act(async () => {
      result.current.display.menu.onValueChange([
        "constellation:Ursa Major",
        ...nonConstellations,
      ]);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.constellations"]).toBe("ursa_major");

    await act(async () => {
      result.current.display.menu.onValueChange([
        ...CONSTELLATIONS.map((entry) => `constellation:${entry.name}`),
        ...nonConstellations,
      ]);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.constellations"]).toBeUndefined();
  });
});
