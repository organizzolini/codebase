import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QUERY_MENU_MATCH_LIMIT } from "../../../../../../../query-menu-tree/query-menu-tree.constants";
import { BARE_ATTRIBUTE } from "../../../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useAttributeMatches } from "./use-attribute-matches";

import type { AttributeView } from "../../../../attribute-menu.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;
const { listMatches } = renderHook(() => useAttributeMatches()).result.current;

// 🔐 Private Constants

const VIEW: AttributeView = {
  either: undefined,
  failed: new Set(),
  index: indexAttributes(SAMPLE_ATTRIBUTES),
  limits: undefined,
  loading: new Set(),
  picked: new Set(["red"]),
  places: new Map(),
  query: { display: [], layout: "table" },
  strip: "filter",
};

describe(listMatches, () => {
  it("walks every facet in menu order, naming what is above", () => {
    expect(listMatches(VIEW, " GOL ").paths).toStrictEqual([
      { path: ["look", "color", "gold"], trail: "look › color" },
      { path: ["look", "finish", "gold"], trail: "look › finish" },
    ]);
    expect(listMatches({ ...VIEW, strip: "sort" }, "gol").paths).toStrictEqual(
      [],
    );
    expect(listMatches(VIEW, " ")).toStrictEqual({ isCut: false, paths: [] });
  });

  it("is cut at the most matches a menu search draws", () => {
    const roots = Array.from(
      { length: QUERY_MENU_MATCH_LIMIT + 1 },
      (_, at) => ({
        ...BARE_ATTRIBUTE,
        isFilterable: true,
        name: `tone ${at}`,
        slug: `tone-${at}`,
      }),
    );
    const found = listMatches(
      { ...VIEW, index: indexAttributes(roots) },
      "tone",
    );

    expect(found.isCut).toBe(true);
    expect(found.paths).toHaveLength(QUERY_MENU_MATCH_LIMIT);
  });
});
