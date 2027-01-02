import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";
import { SKYFIELD_PROJECTIONS } from "../use-layout-parameters/layout-names.constants";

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

/**
 * Puts every setting back, as a press of its row does.
 */
async function reset(result: { current: UseSkyRowsResult }): Promise<void> {
  await act(async () => {
    find(result.current.items, "sky:reset")?.onPress?.();
    await Promise.resolve();
  });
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
      expect(result.current.picked).not.toContain("sky:lines");
    });

    it("draws the boundaries by default and writes false to hide them", async () => {
      const { getSearch, result } = await render("table");

      expect(result.current.picked).toContain("sky:boundaries");

      await pick(result, "sky:boundaries");

      expect(getSearch()).toMatchObject({ "skyfield.boundaries": false });
      expect(result.current.picked).not.toContain("sky:boundaries");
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
        "skyfield.lines": false,
        "skyfield.opacity": 0.4,
        "skyfield.signPie": true,
        "skyfield.stars": false,
        "skyfield.top": "#ff0000",
      });

      await reset(result);

      expect(getSearch()).not.toHaveProperty("skyfield.boundaries");
      expect(getSearch()).not.toHaveProperty("skyfield.lines");
      expect(getSearch()).not.toHaveProperty("skyfield.opacity");
      expect(getSearch()).not.toHaveProperty("skyfield.signPie");
      expect(getSearch()).not.toHaveProperty("skyfield.stars");
      expect(getSearch()).not.toHaveProperty("skyfield.top");
    });

    it("picks the figures drawn one by one", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.constellations": "none",
      });

      await pick(result, "constellation:Orion");

      expect(getSearch()).toMatchObject({ "skyfield.constellations": "orion" });
    });

    it("zooms the backdrop by its field of view, and names no default", async () => {
      const { getSearch, result } = await render("table");
      const read = (): Slider => inputOf(result, "skyfield.vFov", "slider");

      expect(read()).toMatchObject({ maximum: 4, minimum: 0.5, value: 1 });

      await act(async () => {
        read().onValueChange(2);
        await Promise.resolve();
      });

      expect(getSearch()).toMatchObject({ "skyfield.vFov": 45 });
      expect(read().value).toBe(2);

      await act(async () => {
        read().onValueChange(1);
        await Promise.resolve();
      });

      expect(getSearch()).not.toHaveProperty("skyfield.vFov");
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

  describe("projections", () => {
    /** The values of a branch's rows. */
    function listValues(
      result: { current: UseSkyRowsResult },
      branch: string,
    ): string[] {
      return (find(result.current.items, branch)?.children ?? []).map(
        ({ value }) => value,
      );
    }

    it("lists the nine as the Layout menu does, and leaves the layout alone", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.altBottom": 10,
      });
      const radios = find(
        result.current.items,
        "branch:projection",
      )?.children?.filter(({ radio }) => radio);

      expect(
        radios?.map(({ header, keywords, label, note, value }) => ({
          formalName: keywords?.[0],
          label,
          name: value.slice("projection:".length),
          note,
          shape: header,
        })),
      ).toStrictEqual(SKYFIELD_PROJECTIONS);
      expect(result.current.picked).toContain("projection:stereographic");

      await pick(result, "projection:gnomonic");

      expect(getSearch()).toStrictEqual({
        layout: "table",
        "skyfield.altBottom": 10,
        "skyfield.projection": "gnomonic",
      });
      expect(result.current.picked).toContain("projection:gnomonic");
      expect(result.current.picked).not.toContain("projection:stereographic");

      await pick(result, "projection:hammer");

      expect(getSearch()).toStrictEqual({
        layout: "table",
        "skyfield.projection": "hammer",
      });

      await pick(result, "projection:stereographic");

      expect(getSearch()).toStrictEqual({ layout: "table" });
    });

    it.each([
      ["stereographic", []],
      ["azimuthalEquidistant", []],
      ["lambertEqualArea", []],
      ["orthographic", []],
      ["gnomonic", []],
      ["equirectangular", ["skyfield.standardParallel"]],
      ["mercator", []],
      ["mollweide", []],
      ["hammer", []],
    ])(
      "offers behind a calendar only what changes a %s map",
      async (projection, own) => {
        const { result } = await render("table", {
          "skyfield.projection": projection,
        });

        expect(listValues(result, "branch:sky")).toStrictEqual([
          "sky:visible",
          "branch:projection",
          ...(projection === "azimuthalEquidistant" ||
          projection === "lambertEqualArea"
            ? ["branch:pole"]
            : []),
          "sky:stars",
          "sky:ecliptic",
          "branch:background",
          "sky:reset",
          "branch:constellations-zodiac",
          "branch:constellations-northern",
          "branch:constellations-equatorial",
          "branch:constellations-southern",
          "branch:constellations-south-polar",
          "sky:lines",
          "sky:boundaries",
        ]);
        expect(
          listValues(result, "branch:projection").slice(0, -9),
        ).toStrictEqual(own);
      },
    );

    it.each([
      ["gnomonic", ["pole:north", "pole:south"]],
      ["equirectangular", []],
      ["hammer", []],
    ])(
      "lists no projections in the skyfield layout, only a %s map's own settings",
      async (projection, poles) => {
        const { result } = await render("skyfield", {
          "skyfield.projection": projection,
        });

        expect(
          find(result.current.items, `projection:${projection}`),
        ).toBeUndefined();
        expect(listValues(result, "branch:pole")).toStrictEqual(poles);
        expect(
          find(result.current.items, "skyfield.standardParallel") !== undefined,
        ).toBe(projection === "equirectangular");
      },
    );

    it.each(["table", "skyfield"] as const)(
      "writes the pole in the %s layout, unless it is the north",
      async (layout) => {
        const { getSearch, result } = await render(layout, {
          "skyfield.projection": "lambertEqualArea",
        });

        expect(result.current.picked).toContain("pole:north");

        await pick(result, "pole:south");

        expect(getSearch()["skyfield.pole"]).toBe("south");
        expect(result.current.picked).toContain("pole:south");
        expect(result.current.picked).not.toContain("pole:north");

        await pick(result, "pole:north");

        expect(getSearch()).not.toHaveProperty(["skyfield.pole"]);
      },
    );

    it("writes the standard parallel, and removes it at 0", async () => {
      const { getSearch, result } = await render("skyfield", {
        "skyfield.projection": "equirectangular",
      });
      const read = (): Slider =>
        inputOf(result, "skyfield.standardParallel", "slider");

      expect(read()).toMatchObject({ maximum: 80, minimum: 0, value: 0 });

      await act(async () => {
        read().onValueChange(40);
        await Promise.resolve();
      });

      expect(getSearch()["skyfield.standardParallel"]).toBe(40);

      await act(async () => {
        read().onValueChange(0);
        await Promise.resolve();
      });

      expect(getSearch()).not.toHaveProperty(["skyfield.standardParallel"]);
    });

    it("clears all three on Default skyfield", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.pole": "south",
        "skyfield.projection": "equirectangular",
        "skyfield.standardParallel": 40,
      });

      await reset(result);

      expect(getSearch()).toStrictEqual({ layout: "table" });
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
      const longitude = inputOf(result, "skyfield.lon", "slider");
      const width = inputOf(result, "skyfield.eclipticWidth", "slider");

      expect(longitude).toMatchObject({
        maximum: 180,
        minimum: -180,
        unit: "°",
      });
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
