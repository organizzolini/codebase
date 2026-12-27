import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFacetKeys } from "./use-facet-keys";

describe(useFacetKeys, () => {
  it("returns its result", () => {
    const { rerender, result } = renderHook(({ ids }) => useFacetKeys(ids), {
      initialProps: { ids: ["a", "b"] },
    });

    expect(result.current).toStrictEqual({ keys: ["facet-1", "facet-2"] });

    rerender({ ids: ["b", "c"] });

    expect(result.current).toStrictEqual({ keys: ["facet-2", "facet-3"] });
  });

  /** The keys of each list of facets drawn, one after another. */
  function draw(
    ...lists: [readonly string[], ...(readonly string[])[]]
  ): (readonly string[])[] {
    const [first, ...rest] = lists;
    const { rerender, result } = renderHook(({ ids }) => useFacetKeys(ids), {
      initialProps: { ids: first },
    });
    const drawn = [result.current.keys];

    for (const ids of rest) {
      rerender({ ids });
      drawn.push(result.current.keys);
    }

    return drawn;
  }

  it("gives each facet a key of its own", () => {
    expect(draw(["a", "b"])).toStrictEqual([["facet-1", "facet-2"]]);
  });

  it("keeps a facet's key as it moves", () => {
    expect(draw(["a", "b"], ["b", "a"])[1]).toStrictEqual([
      "facet-2",
      "facet-1",
    ]);
  });

  it("hands the key of a replaced facet to the one in its place", () => {
    expect(draw(["a", "b"], ["c", "b"])[1]).toStrictEqual([
      "facet-1",
      "facet-2",
    ]);
  });

  it("tells facets of one name apart", () => {
    expect(draw(["a", "a"], ["a", "a", "a"])).toStrictEqual([
      ["facet-1", "facet-2"],
      ["facet-1", "facet-2", "facet-3"],
    ]);
  });

  it("keeps a facet's key when its twin before it is replaced", () => {
    expect(draw(["e", "e"], ["x", "e"])[1]).toStrictEqual([
      "facet-1",
      "facet-2",
    ]);
  });

  it("gives an added facet a new key, and drops a removed one's", () => {
    expect(draw(["a", "b"], ["a", "c", "b"])[1]).toStrictEqual([
      "facet-1",
      "facet-3",
      "facet-2",
    ]);
    expect(draw(["a", "b"], ["b"])[1]).toStrictEqual(["facet-2"]);
  });
});
