import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useAttributePicks } from "../use-attribute-picks/use-attribute-picks";

import { useLevelToggle } from "./use-level-toggle";

import type { QueryState } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../attribute-menu.types";

const { pickedSlugs, toLevels } = renderHook(() => useAttributePicks()).result
  .current;
const { toggleLevel: toggleLevelWith } = renderHook(() => useLevelToggle())
  .result.current;
const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const toggleLevel = (
  index: Parameters<typeof toggleLevelWith>[0],
  query: Parameters<typeof toggleLevelWith>[1],
  at: Omit<Parameters<typeof toggleLevelWith>[2], "toLevels">,
): ReturnType<typeof toggleLevelWith> =>
  toggleLevelWith(index, query, { ...at, toLevels });

const INDEX = indexAttributes(SAMPLE_ATTRIBUTES);

const EMPTY: QueryState = {
  display: [],
  filtering: { rules: [] },
  layout: "table",
};

const grouped = (...levels: readonly string[]): QueryState => ({
  ...EMPTY,
  grouping: { levels },
});

/** A sort, a leading minus meaning descending. */
const sorted = (...levels: readonly string[]): QueryState => ({
  ...EMPTY,
  sorting: {
    levels: levels.map((level) =>
      level.startsWith("-")
        ? { field: level.slice(1), order: "DESCENDING" }
        : { field: level, order: "ASCENDING" },
    ),
  },
});

const level = (
  strip: "group" | "sort",
  query: QueryState,
  path: string,
): QueryState => toggleLevel(INDEX, query, { path: path.split("/"), strip });

/** A box's state over what it covers. */
const boxState = (
  covered: readonly string[] | undefined,
  picked: ReadonlySet<string>,
): string => {
  const count = (covered ?? []).filter((slug) => picked.has(slug)).length;

  if (count === 0) return "off";

  return count === covered?.length ? "on" : "partial";
};

const stateOf = (
  query: QueryState,
  slug: string,
  strip: AttributeStrip = "filter",
): string =>
  boxState(
    INDEX.covered[strip].get(slug),
    pickedSlugs(INDEX, query, { strip }),
  );

describe("attribute menu", () => {
  describe("group and sort ticks", () => {
    it("adds a root in place of its first picked attribute", () => {
      const query = grouped("place", "shape", "kind", "color");

      expect(level("group", query, "look")).toStrictEqual(
        grouped("place", "look", "kind"),
      );
      expect(level("group", grouped("place"), "look")).toStrictEqual(
        grouped("place", "look"),
      );
    });

    it("leaves the other three of a root of four, in order and place", () => {
      const query = level(
        "group",
        grouped("place", "look", "kind"),
        "look/shape",
      );

      expect(query).toStrictEqual(
        grouped("place", "color", "finish", "weight-by-ten", "kind"),
      );
      expect(stateOf(query, "look", "group")).toBe("partial");
      expect(stateOf(query, "weight", "group")).toBe("on");
    });

    it("keeps a sort's direction over the attributes it splits into", () => {
      expect(
        level("sort", sorted("-look", "place"), "look/shape"),
      ).toStrictEqual(sorted("-color", "-finish", "-weight", "place"));
    });

    it("lists an attribute once when its root is split", () => {
      expect(
        level("sort", sorted("color", "look"), "look/shape"),
      ).toStrictEqual(sorted("color", "finish", "weight"));
    });

    it("groups by an attribute's first step and clears any step", () => {
      const query = level("group", EMPTY, "look/weight");

      expect(query).toStrictEqual(grouped("weight-by-ten"));
      expect(
        level("group", grouped("weight-by-hundred"), "look/weight").grouping,
      ).toBeUndefined();
    });

    it.each([
      ["record/kind", grouped("kind")],
      ["record", grouped("kind")],
      ["record", grouped("record")],
    ])("never removes a required grouping by %s", (path, query) => {
      expect(level("group", query, path)).toBe(query);
    });

    it("keeps a required grouping split from its root", () => {
      const query = grouped("record", "place");

      expect(level("group", query, "record")).toBe(query);
      expect(level("group", grouped("look", "kind"), "look")).toStrictEqual(
        grouped("kind"),
      );
    });

    it.each(["record/texture", "record/status"])(
      "leaves the query alone for %s",
      (path) => {
        expect(level("group", EMPTY, path)).toBe(EMPTY);
      },
    );
  });
});
