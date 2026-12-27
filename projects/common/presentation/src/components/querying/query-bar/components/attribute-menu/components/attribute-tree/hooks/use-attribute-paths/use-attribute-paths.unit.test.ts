import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../attribute-menu.fixtures";

import { useAttributePaths } from "./use-attribute-paths";

import type { AttributeView } from "../../../../attribute-menu.types";
import { useAttributeIndex } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const { listPaths } = renderHook(() => useAttributePaths()).result.current;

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

describe(listPaths, () => {
  it("lists what the strip offers, and a root holding any of it", () => {
    const sorted = { ...VIEW, strip: "sort" as const };
    const slugs = (path: string[]): (string | undefined)[] =>
      listPaths(sorted, path).map((node) => node.path.at(-1));

    expect(slugs([])).toStrictEqual(["look", "origin", "record"]);
    expect(slugs(["record"])).toStrictEqual(["label", "texture"]);
  });
});
