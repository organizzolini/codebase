import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { CONSTELLATIONS } from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { useDisplaySky } from "../use-display-sky/use-display-sky";

import { useSkyfieldDisplay } from "./use-skyfield-display";

import type { QueryMenuButtonsInput } from "../../../../../query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.types";

describe(useSkyfieldDisplay, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ sky: useDisplaySky() }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      display: expect.objectContaining({
        facets: [
          expect.objectContaining({
            key: "display",
            label: "Glyphs",
          }),
        ],
        names: ["Glyphs"],
        title: "Display",
      }) as unknown,
    });

    const disabled = renderHook(
      () => useSkyfieldDisplay({ enabled: false, sky: useDisplaySky() }),
      { wrapper },
    );

    expect(disabled.result.current.display.menu.items).toStrictEqual([]);
    expect(disabled.result.current.display.menu.value).toStrictEqual([]);
  });

  it("folds Stars, Constellations, Ecliptic, Info cards, and styling into Skyfield Display without a Zodiac folder", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
    });
    const { result } = renderHook(
      () => useSkyfieldDisplay({ sky: useDisplaySky() }),
      { wrapper },
    );

    expect(
      result.current.display.menu.items.map((item) => item.label),
    ).toStrictEqual([
      "Symbols",
      "Stars",
      "Constellations",
      "Ecliptic",
      "Info cards",
      "Sky colors",
    ]);

    const starsItem = result.current.display.menu.items[1];
    const constellationsItem = result.current.display.menu.items[2];
    const eclipticItem = result.current.display.menu.items[3];

    expect(starsItem?.value).toBe("sky:stars");
    expect(starsItem?.children?.map((child) => child.value)).not.toContain(
      "sky:stars",
    );
    expect(eclipticItem?.value).toBe("sky:ecliptic");
    expect(eclipticItem?.children?.map((child) => child.value)).not.toContain(
      "sky:ecliptic",
    );
    expect(
      constellationsItem?.children?.map((child) => child.value),
    ).toStrictEqual([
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
    ]);

    const { selectable } = result.current.display.menu;

    if (
      typeof selectable !== "function" ||
      starsItem === undefined ||
      eclipticItem === undefined
    ) {
      throw new Error("Expected selectable predicate and Stars/Ecliptic items");
    }

    expect(selectable(starsItem)).toBe(true);
    expect(selectable(eclipticItem)).toBe(true);
    expect(
      selectable({ label: "Line color", value: "skyfield.lineColor" }),
    ).toBe(false);

    const readSymbolsInput = (): QueryMenuButtonsInput => {
      const input = result.current.display.menu.inputs?.["symbols"];

      if (input?.kind !== "buttons") {
        throw new Error("Expected symbols buttons input");
      }

      return input;
    };

    expect(readSymbolsInput()).toMatchObject({
      kind: "buttons",
      value: "glyphs",
    });

    await act(async () => {
      readSymbolsInput().onValueChange("emojis");
      await Promise.resolve();
    });

    expect(getSearch()["layout.symbols"]).toBe("emojis");
    expect(result.current.display.names).toStrictEqual(["Emojis"]);

    await act(async () => {
      readSymbolsInput().onValueChange("glyphs");
      await Promise.resolve();
    });

    expect(getSearch()["layout.symbols"]).toBeUndefined();
    expect(result.current.display.names).toStrictEqual(["Glyphs"]);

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

    // Toggle Ecliptic off, then back on
    await act(async () => {
      result.current.display.menu.onValueChange(
        result.current.display.menu.value.filter(
          (entry) => entry !== "sky:ecliptic",
        ),
      );
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.ecliptic"]).toBe(false);

    await act(async () => {
      result.current.display.menu.onValueChange([
        ...result.current.display.menu.value,
        "sky:ecliptic",
      ]);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.ecliptic"]).toBeUndefined();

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
        "constellation:Boötes",
        "constellation:Ursa Major",
        ...nonConstellations,
      ]);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.constellations"]).toBe("bootes,ursa_major");
    expect(result.current.display.menu.value).toContain("constellation:Boötes");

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
