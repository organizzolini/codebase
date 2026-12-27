import { describe, expect, it } from "vitest";

import { NO_FACET_KEYS } from "./use-facet-keys.constants";
import { toFacetKeys } from "./use-facet-keys.utilities";

describe(toFacetKeys, () => {
  const first = toFacetKeys(["a", "b"], NO_FACET_KEYS);

  it("gives each facet a key of its own", () => {
    expect(first.keys).toStrictEqual(["facet-1", "facet-2"]);
  });

  it("keeps a facet's key as it moves", () => {
    expect(toFacetKeys(["b", "a"], first).keys).toStrictEqual([
      "facet-2",
      "facet-1",
    ]);
  });

  it("hands the key of a replaced facet to the one in its place", () => {
    expect(toFacetKeys(["c", "b"], first).keys).toStrictEqual([
      "facet-1",
      "facet-2",
    ]);
  });

  it("tells facets of one name apart", () => {
    const repeated = toFacetKeys(["a", "a"], NO_FACET_KEYS);

    expect(repeated.keys).toStrictEqual(["facet-1", "facet-2"]);
    expect(toFacetKeys(["a", "a", "a"], repeated).keys).toStrictEqual([
      "facet-1",
      "facet-2",
      "facet-3",
    ]);
  });

  it("keeps a facet's key when its twin before it is replaced", () => {
    const repeated = toFacetKeys(["e", "e"], NO_FACET_KEYS);

    expect(toFacetKeys(["x", "e"], repeated).keys).toStrictEqual([
      "facet-1",
      "facet-2",
    ]);
  });

  it("gives an added facet a new key, and drops a removed one's", () => {
    expect(toFacetKeys(["a", "c", "b"], first).keys).toStrictEqual([
      "facet-1",
      "facet-3",
      "facet-2",
    ]);
    expect(toFacetKeys(["b"], first).keys).toStrictEqual(["facet-2"]);
  });
});
