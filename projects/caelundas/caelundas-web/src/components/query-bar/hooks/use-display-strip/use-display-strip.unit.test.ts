import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { useDisplayStrip } from "./use-display-strip";

import type { RenderedSearch } from "../../../../../testing/render-with-search";
import type {
  QueryMenuButtonsInput,
  QueryMenuColorInput,
  QueryMenuSliderInput,
} from "../../../query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseDisplayStripResult } from "./use-display-strip.types";
import type { CascaderNode } from "@codebase/presentation";

/**
 * Finds a row of the tree by value, at any depth.
 */
function find(
  nodes: readonly CascaderNode[],
  value: string,
): CascaderNode | undefined {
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
 * Picks a row the way the tree does: the value with the row added or taken away.
 */
async function pick(
  result: { current: UseDisplayStripResult },
  leaf: string,
): Promise<void> {
  const { menu } = result.current;

  await act(async () => {
    menu.onValueChange(
      menu.value.includes(leaf)
        ? menu.value.filter((entry) => entry !== leaf)
        : [...menu.value, leaf],
    );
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
  result: { current: UseDisplayStripResult };
}> {
  const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
    layout,
    ...search,
  });
  const { result } = renderHook(() => useDisplayStrip({ layout }), { wrapper });

  await act(async () => {
    await Promise.resolve();
  });

  return { getHistoryLength, getSearch, result };
}

describe(useDisplayStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "table" });
    const { result } = renderHook(() => useDisplayStrip({ layout: "table" }), {
      wrapper,
    });

    expect(result.current).toStrictEqual({
      facets: [
        {
          icon: expect.anything(),
          key: "display",
          label: "Glyphs",
          menu: expect.objectContaining({ multiple: true }),
        },
      ],
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({
        multiple: true,
        placeholder: "Search displays...",
      }),
      names: ["Glyphs"],
      title: "Display",
    });
  });

  it("names the symbols drawn on its one facet, without an ellipsis", async () => {
    const { result } = await render("table", { "layout.symbols": "emojis" });

    expect(result.current.facets).toHaveLength(1);
    expect(result.current.facets[0]?.label).toBe("Emojis");
    expect(result.current.facets[0]?.ellipsis).toBeUndefined();
  });

  it("lists Symbols, Colors and Skyfield, and the comparison on a metric layout", async () => {
    const table = await render("table");
    const charts = await render("charts");

    expect(
      table.result.current.menu.items.map((item) => item.label),
    ).toStrictEqual(["Symbols", "Colors", "Skyfield"]);
    expect(
      charts.result.current.menu.items.map((item) => item.label),
    ).toStrictEqual([
      "Symbols",
      "Colors",
      "Compare to previous period",
      "Skyfield",
    ]);
  });

  it("describes every row it lists", async () => {
    const { result } = await render("charts");
    const rows = [
      ...result.current.menu.items,
      ...(find(result.current.menu.items, "branch:sky")?.children ?? []),
    ];

    for (const row of rows) {
      expect(row.description).toBeDefined();
    }
  });

  describe("symbols", () => {
    it("is a button group of Glyphs and Emojis, the one drawn picked", async () => {
      const { result } = await render("table", { "layout.symbols": "emojis" });
      const input = result.current.menu.inputs?.["symbols"] as
        | QueryMenuButtonsInput
        | undefined;

      expect(input?.options).toStrictEqual([
        { label: "Glyphs", value: "glyphs" },
        { label: "Emojis", value: "emojis" },
      ]);
      expect(input?.value).toBe("emojis");
    });

    it("writes the symbols in place, leaving glyphs, the default, out", async () => {
      const { getHistoryLength, getSearch, result } = await render("table");
      const before = getHistoryLength();
      const read = (): QueryMenuButtonsInput =>
        result.current.menu.inputs?.["symbols"] as QueryMenuButtonsInput;

      await act(async () => {
        read().onValueChange("emojis");
        await Promise.resolve();
      });

      expect(getSearch()).toMatchObject({ "layout.symbols": "emojis" });

      await act(async () => {
        read().onValueChange("glyphs");
        await Promise.resolve();
      });

      expect(getSearch()).not.toHaveProperty("layout.symbols");
      expect(getHistoryLength()).toBe(before);
    });
  });

  describe("colors", () => {
    it("is ticked unless the link turns it off", async () => {
      const on = await render("table");
      const off = await render("table", { "layout.colors": false });

      expect(on.result.current.menu.value).toContain("colors");
      expect(off.result.current.menu.value).not.toContain("colors");
    });

    it("writes false to turn it off and leaves the key out to turn it on", async () => {
      const { getSearch, result } = await render("table");

      await pick(result, "colors");

      expect(getSearch()).toMatchObject({ "layout.colors": false });

      await pick(result, "colors");

      expect(getSearch()).not.toHaveProperty("layout.colors");
    });
  });

  describe("compare", () => {
    it("is ticked on a metric layout whose link compares", async () => {
      const { result } = await render("charts", { "layout.compare": true });

      expect(result.current.menu.value).toContain("compare");
    });

    it("is not ticked and is disabled, with its note, while grouped by a date", async () => {
      const { result } = await render("charts", {
        group: [{ field: "month" }],
        "layout.compare": true,
      });
      const row = find(result.current.menu.items, "compare");

      expect(result.current.menu.value).not.toContain("compare");
      expect(row?.disabled).toBe(true);
      expect(row?.description).toBe(
        "Not available while grouped by dates: the period before has different ones.",
      );
    });

    it("stays enabled while grouped by weekday or hour", async () => {
      const { result } = await render("charts", {
        group: [{ field: "weekday" }, { field: "hour" }],
      });

      expect(find(result.current.menu.items, "compare")?.disabled).not.toBe(
        true,
      );
    });

    it("keeps the link's comparison while grouped by a date", async () => {
      const { getSearch } = await render("charts", {
        group: [{ field: "during-day" }],
        "layout.compare": true,
      });

      expect(getSearch()).toMatchObject({ "layout.compare": true });
    });

    it("writes the comparison in place of a new history entry", async () => {
      const { getHistoryLength, getSearch, result } = await render("charts");
      const before = getHistoryLength();

      await pick(result, "compare");

      expect(getSearch()).toMatchObject({ "layout.compare": true });
      expect(getHistoryLength()).toBe(before);
    });
  });

  describe("a pick", () => {
    it("takes the comparison out again when it is ticked", async () => {
      const { getSearch, result } = await render("charts", {
        "layout.compare": true,
      });

      await pick(result, "compare");

      expect(getSearch()["layout.compare"]).toBeUndefined();
    });

    it("writes nothing when the value stays as it is", async () => {
      const { getHistoryLength, getSearch, result } = await render("charts", {
        "layout.compare": true,
      });
      const before = getSearch();
      const history = getHistoryLength();

      await act(async () => {
        result.current.menu.onValueChange([...result.current.menu.value]);
        await Promise.resolve();
      });

      expect(getSearch()).toStrictEqual(before);
      expect(getHistoryLength()).toBe(history);
    });
  });

  describe("skyfield", () => {
    it("nests the switches, opacity, figures and each setting's branch", async () => {
      const { result } = await render("table");
      const sky = find(result.current.menu.items, "branch:sky");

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
        result.current.menu.items,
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
      expect(find(result.current.menu.items, "branch:lines")).toBeUndefined();
      expect(
        find(result.current.menu.items, "branch:boundaries"),
      ).toBeUndefined();
    });

    it("is shown unless the link says off, and a pick writes it", async () => {
      const shown = await render("table");
      const hidden = await render("table", { skyfield: "off" });

      expect(shown.result.current.menu.value).toContain("sky:visible");
      expect(hidden.result.current.menu.value).not.toContain("sky:visible");

      await pick(shown.result, "sky:visible");

      expect(shown.getSearch()).toMatchObject({ skyfield: "off" });
    });

    it("draws the ecliptic by default and writes false to hide it", async () => {
      const { getSearch, result } = await render("table");

      expect(result.current.menu.value).toContain("sky:ecliptic");

      await pick(result, "sky:ecliptic");

      expect(getSearch()).toMatchObject({ "skyfield.ecliptic": false });
    });

    it("draws the lines by default and writes false to hide them", async () => {
      const { getSearch, result } = await render("table");

      expect(result.current.menu.value).toContain("sky:lines");

      await pick(result, "sky:lines");

      expect(getSearch()).toMatchObject({ "skyfield.lines": false });
    });

    it("hides the boundaries by default and writes true to draw them", async () => {
      const { getSearch, result } = await render("table");

      expect(result.current.menu.value).not.toContain("sky:boundaries");

      await pick(result, "sky:boundaries");

      expect(getSearch()).toMatchObject({ "skyfield.boundaries": true });
    });

    it("declares the boundary width and removes it set back to its default, 0.8", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.boundaryWidth": 2,
      });
      const read = (): QueryMenuSliderInput =>
        result.current.menu.inputs?.[
          "skyfield.boundaryWidth"
        ] as QueryMenuSliderInput;

      expect(read()).toMatchObject({ kind: "slider", maximum: 4, value: 2 });

      await act(async () => {
        read().onValueChange(0.8);
        await Promise.resolve();
      });

      expect(getSearch()).not.toHaveProperty("skyfield.boundaryWidth");
    });

    it("puts every skyfield setting back on Default skyfield", async () => {
      const { getSearch, result } = await render("table", {
        "skyfield.boundaries": true,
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
      const none = find(result.current.menu.items, "constellations:none");

      expect(none?.radio).toBe(true);
      expect(result.current.menu.value).toContain("constellations:none");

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
        find(result.current.menu.items, "branch:zodiac")?.children,
      ).toHaveLength(12);

      await pick(result, "constellation:Orion");

      expect(getSearch()).toMatchObject({ "skyfield.constellations": "orion" });
    });

    it("surfaces presentation-only Skyfield display controls on the skyfield layout", async () => {
      const { getSearch, result } = await render("skyfield");
      const starBranch = find(result.current.menu.items, "sky:stars");

      expect(result.current.facets).toStrictEqual([
        expect.objectContaining({ key: "display", label: "Glyphs" }),
      ]);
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

      expect(getSearch()).toMatchObject({ "skyfield.starCards": true });

      await act(async () => {
        result.current.menu.onValueChange([...result.current.menu.value]);
        await Promise.resolve();
      });
    });
  });

  describe("sliders", () => {
    it("declares opacity from 0 to 1 in steps of 0.05, at the link's value", async () => {
      const { result } = await render("table", { "skyfield.opacity": 0.4 });
      const input = result.current.menu.inputs?.["skyfield.opacity"] as
        | QueryMenuSliderInput
        | undefined;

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
      const lat = result.current.menu.inputs?.["skyfield.lat"] as
        | QueryMenuSliderInput
        | undefined;
      const width = result.current.menu.inputs?.["skyfield.eclipticWidth"] as
        | QueryMenuSliderInput
        | undefined;

      expect(lat).toMatchObject({ maximum: 90, minimum: 1, unit: "°" });
      expect(width).toMatchObject({ maximum: 4, minimum: 0, step: 0.1 });
      expect(
        find(result.current.menu.items, "skyfield.eclipticWidth")?.label,
      ).toBe("Ecliptic line width");
    });

    it("writes a number to the link, and removes the key once it is the default, 0.25", async () => {
      const { getSearch, result } = await render("table");
      const read = (): QueryMenuSliderInput =>
        result.current.menu.inputs?.[
          "skyfield.opacity"
        ] as QueryMenuSliderInput;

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
      const input = result.current.menu.inputs?.["skyfield.top"] as
        | QueryMenuColorInput
        | undefined;

      expect(input).toMatchObject({ kind: "color", value: "#ff00aa" });
    });

    it("writes the color picked as the link took it before", async () => {
      const { getSearch, result } = await render("table");

      await act(async () => {
        (
          result.current.menu.inputs?.["skyfield.eclipticColor"] as
            | QueryMenuColorInput
            | undefined
        )?.onValueChange("#ff0000");
        await Promise.resolve();
      });

      expect(getSearch()).toMatchObject({
        "skyfield.eclipticColor": "#ff0000",
      });
    });
  });
});
