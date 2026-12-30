import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { useSkyRows } from "./use-sky-rows";

import type { RenderedSearch } from "../../../../../testing/render-with-search";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { UseSkyRowsResult } from "./use-sky-rows.types";
import type { QueryMenuNode } from "@codebase/presentation";

type Slider = Extract<QueryMenuNode["input"], { kind: "slider" }>;

/**
 * Finds a row of the tree by value, at any depth.
 */
function find(
  nodes: readonly QueryMenuNode[],
  value: string,
): QueryMenuNode | undefined {
  for (const node of nodes) {
    const found =
      node.value === value ? node : find(node.children ?? [], value);

    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
}

/**
 * The input a row holds, of the kind expected.
 */
function inputOf<Kind extends "color" | "slider">(
  result: { current: UseSkyRowsResult },
  value: string,
  kind: Kind,
): Extract<QueryMenuNode["input"], { kind: Kind }> {
  const input = find(result.current.items, value)?.input;

  if (input?.kind !== kind) {
    throw new Error(`Expected a ${kind} input`);
  }

  return input as Extract<QueryMenuNode["input"], { kind: Kind }>;
}

/**
 * Ticks or clears a row, as the strip tells of it.
 */
async function pick(
  result: { current: UseSkyRowsResult },
  leaf: string,
): Promise<void> {
  await act(async () => {
    result.current.onPick([leaf]);
    await Promise.resolve();
  });
}

/**
 * Renders the hook for a layout on a link.
 */
async function render(
  layout: LayoutName,
  search: Readonly<Record<string, unknown>> = {},
): Promise<{
  getHistoryLength: () => number;
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseSkyRowsResult };
}> {
  const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
    layout,
    ...search,
  });
  const { result } = renderHook(() => useSkyRows({ layout }), { wrapper });

  await act(async () => {
    await Promise.resolve();
  });

  return { getHistoryLength, getSearch, result };
}

describe(useSkyRows, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "table" });
    const { result } = renderHook(() => useSkyRows({ layout: "table" }), {
      wrapper,
    });

    expect(result.current).toStrictEqual({
      items: [expect.objectContaining({ label: "Skyfield" })],
      onPick: expect.any(Function),
      picked: expect.arrayContaining(["sky:visible"]),
    });
  });

  it("notes every row it lists", async () => {
    const { result } = await render("charts");
    const rows = find(result.current.items, "branch:sky")?.children ?? [];

    for (const row of rows) {
      expect(row.note).toBeDefined();
    }
  });

  it("writes nothing for a change that toggles none of its rows", async () => {
    const { getHistoryLength, getSearch, result } = await render("table");
    const before = getSearch();
    const history = getHistoryLength();

    await act(async () => {
      result.current.onPick([]);
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual(before);
    expect(getHistoryLength()).toBe(history);
  });

  describe("skyfield", () => {
    it("nests the switches, opacity, figures and each setting's branch", async () => {
      const { result } = await render("table");
      const sky = find(result.current.items, "branch:sky");

      expect(sky?.children?.map((child) => child.label)).toStrictEqual([
        "Show the skyfield",
        "Default skyfield",
        "Opacity",
        "Constellations",
        "Ecliptic",
        "Stars",
        "Angles",
        "Background",
      ]);
    });

    it("groups the figure lines and the boundaries under Constellations after the picker", async () => {
      const { result } = await render("table");
      const constellations = find(
        result.current.items,
        "branch:constellations",
      );

      expect(
        constellations?.children?.map((child) => child.value),
      ).toStrictEqual([
        "constellations:all",
        "constellations:zodiac",
        "constellations:none",
        "branch:zodiac",
        "branch:others",
        "sky:lines",
        "skyfield.lineColor",
        "skyfield.lineOpacity",
        "skyfield.lineWidth",
        "sky:boundaries",
        "skyfield.boundaryColor",
        "skyfield.boundaryOpacity",
        "skyfield.boundaryWidth",
      ]);
      expect(find(result.current.items, "branch:lines")).toBeUndefined();
      expect(find(result.current.items, "branch:boundaries")).toBeUndefined();
    });

    it("is shown unless the link says off, and a pick writes it", async () => {
      const shown = await render("table");
      const hidden = await render("table", { skyfield: "off" });

      expect(shown.result.current.picked).toContain("sky:visible");
      expect(hidden.result.current.picked).not.toContain("sky:visible");

      await pick(shown.result, "sky:visible");

      expect(shown.getSearch()).toMatchObject({ skyfield: "off" });
    });

    it("draws the ecliptic by default and writes false to hide it", async () => {
      const { getSearch, result } = await render("table");

      expect(result.current.picked).toContain("sky:ecliptic");

      await pick(result, "sky:ecliptic");

      expect(getSearch()).toMatchObject({ "skyfield.ecliptic": false });
    });

    it("draws the lines by default and writes false to hide them", async () => {
      const { getSearch, result } = await render("table");

      expect(result.current.picked).toContain("sky:lines");

      await pick(result, "sky:lines");

      expect(getSearch()).toMatchObject({ "skyfield.lines": false });
    });

    it("draws the boundaries by default and writes false to hide them", async () => {
      const { getSearch, result } = await render("table");

      expect(result.current.picked).toContain("sky:boundaries");

      await pick(result, "sky:boundaries");

      expect(getSearch()).toMatchObject({ "skyfield.boundaries": false });
    });

    it("declares the boundary width and removes it set back to its default, 0.8", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.boundaryWidth": 2,
      });
      const read = (): Slider =>
        inputOf(result, "skyfield.boundaryWidth", "slider");

      expect(read()).toMatchObject({ kind: "slider", maximum: 4, value: 2 });

      await act(async () => {
        read().onValueChange(0.8);
        await Promise.resolve();
      });

      expect(getSearch()).not.toHaveProperty("skyfield.boundaryWidth");
    });

    it("puts every skyfield setting back on Default skyfield", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.boundaries": false,
        "skyfield.lat": 40,
        "skyfield.lines": false,
        "skyfield.opacity": 0.4,
        "skyfield.top": "#ff0000",
      });

      await pick(result, "sky:reset");

      expect(getSearch()).not.toHaveProperty("skyfield.boundaries");
      expect(getSearch()).not.toHaveProperty("skyfield.lines");
      expect(getSearch()).not.toHaveProperty("skyfield.lat");
      expect(getSearch()).not.toHaveProperty("skyfield.opacity");
      expect(getSearch()).not.toHaveProperty("skyfield.top");
    });

    it("picks the figures drawn with radios, then writes the one chosen", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.constellations": "none",
      });
      const none = find(result.current.items, "constellations:none");

      expect(none?.radio).toBe(true);
      expect(result.current.picked).toContain("constellations:none");

      await pick(result, "constellations:zodiac");

      expect(getSearch()).toMatchObject({
        "skyfield.constellations": "zodiac",
      });
    });

    it("lists the zodiac's figures and the others as checkboxes that write the figures drawn", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.constellations": "none",
      });

      expect(
        find(result.current.items, "branch:zodiac")?.children,
      ).toHaveLength(12);

      await pick(result, "constellation:Orion");

      expect(getSearch()).toMatchObject({ "skyfield.constellations": "orion" });
    });

    it("surfaces presentation-only Skyfield display controls on the skyfield layout", async () => {
      const { getSearch, result } = await render("skyfield");
      const starBranch = find(result.current.items, "sky:stars");

      expect(starBranch?.children?.map((item) => item.value)).not.toContain(
        "skyfield.pixelsPerSecond",
      );

      await pick(result, "signs:pie");

      expect(getSearch()).toMatchObject({ "skyfield.signPie": true });

      await pick(result, "sky:constellationCards");

      expect(getSearch()).toMatchObject({
        "skyfield.constellationCards": false,
      });

      await pick(result, "sky:starCards");

      expect(getSearch()).toMatchObject({ "skyfield.starCards": false });

      await pick(result, "sky:starCards");

      expect(getSearch()).not.toHaveProperty("skyfield.starCards");
    });
  });

  describe("sliders", () => {
    it("declares opacity from 0 to 1 in steps of 0.05, at the link's value", async () => {
      const { result } = await render("table", { "skyfield.opacity": 0.4 });
      const input = inputOf(result, "skyfield.opacity", "slider");

      expect(input).toMatchObject({
        kind: "slider",
        maximum: 1,
        minimum: 0,
        step: 0.05,
        value: 0.4,
      });
    });

    it("gives every other number its own range, unit and a slider row", async () => {
      const { result } = await render("table");
      const lat = inputOf(result, "skyfield.lat", "slider");
      const width = inputOf(result, "skyfield.eclipticWidth", "slider");

      expect(lat).toMatchObject({ maximum: 90, minimum: 1, unit: "°" });
      expect(width).toMatchObject({ maximum: 4, minimum: 0, step: 0.1 });
      expect(find(result.current.items, "skyfield.eclipticWidth")?.label).toBe(
        "Ecliptic line width",
      );
    });

    it("writes a number to the link, and removes the key once it is the default, 0.25", async () => {
      const { getSearch, result } = await render("table");
      const read = (): Slider => inputOf(result, "skyfield.opacity", "slider");

      await act(async () => {
        read().onValueChange(0.35);
        await Promise.resolve();
      });

      expect(getSearch()).toMatchObject({ "skyfield.opacity": 0.35 });

      await act(async () => {
        read().onValueChange(0.25);
        await Promise.resolve();
      });

      expect(getSearch()).not.toHaveProperty("skyfield.opacity");
    });
  });

  describe("colors pickers", () => {
    it("reads each color as the link holds it, in lowercase six digits", async () => {
      const { result } = await render("table", { "skyfield.top": "#F0A" });
      const input = inputOf(result, "skyfield.top", "color");

      expect(input).toMatchObject({ kind: "color", value: "#ff00aa" });
    });

    it("writes the color picked as the link took it before", async () => {
      const { getSearch, result } = await render("table");

      await act(async () => {
        inputOf(result, "skyfield.eclipticColor", "color").onValueChange(
          "#ff0000",
        );
        await Promise.resolve();
      });

      expect(getSearch()).toMatchObject({
        "skyfield.eclipticColor": "#ff0000",
      });
    });
  });
});
