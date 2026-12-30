import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useOpenPath } from "./use-open-path";

import type { UseOpenPathOptions } from "./use-open-path.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const NONE = indexAttributes([]);
const ALL = indexAttributes(SAMPLE_ATTRIBUTES);

/** The options over an index, whose paths are of a root and one attribute. */
function over(index: typeof ALL, opensOn?: string): UseOpenPathOptions {
  return {
    index,
    opensOn,
    toPath: (slug = "") => (index.attributes.has(slug) ? ["look", slug] : []),
  };
}

describe(useOpenPath, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenPath(over(ALL, "color")));

    expect(result.current.open).toStrictEqual(["look", "color"]);
  });

  it("opens once there is something to open on", () => {
    const { rerender, result } = renderHook(useOpenPath, {
      initialProps: over(NONE),
    });

    expect(result.current.open).toStrictEqual([]);

    rerender(over(ALL, "color"));

    expect(result.current.open).toStrictEqual(["look", "color"]);
  });

  it("shuts what is gone", () => {
    const { rerender, result } = renderHook(useOpenPath, {
      initialProps: over(ALL, "color"),
    });

    rerender(over(NONE));

    expect(result.current.open).toStrictEqual([]);
  });
});
