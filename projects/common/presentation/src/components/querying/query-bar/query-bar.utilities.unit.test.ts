import { describe, expect, it, vi } from "vitest";

import { EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";
import {
  nameOf,
  setSlice,
  toNodes,
  toPickFacets,
  toSingle,
} from "./query-bar.utilities";

describe(nameOf, () => {
  it("names the option, else falls back to the slug", () => {
    const options = [{ name: "Table", slug: "table" }];

    expect(nameOf(options, "table")).toBe("Table");
    expect(nameOf(options, "cards")).toBe("cards");
  });
});

describe(setSlice, () => {
  it("sets a slice and removes it, leaving the rest", () => {
    expect(
      setSlice(EMPTY_QUERY, "viewing", { view: "overview" }),
    ).toStrictEqual({ ...EMPTY_QUERY, viewing: { view: "overview" } });
    expect(setSlice(FULL_QUERY, "viewing", undefined)).not.toHaveProperty(
      "viewing",
    );
  });
});

describe(toNodes, () => {
  it("makes a leaf per option, valued with the prefix", () => {
    expect(
      toNodes([{ name: "Prime", note: "Only itself", slug: "prime" }], "tag:"),
    ).toStrictEqual([
      {
        label: "Prime",
        links: undefined,
        note: "Only itself",
        value: "tag:prime",
      },
    ]);
  });
});

describe(toPickFacets, () => {
  it("makes a button per pick that removes it", () => {
    const onRemove = vi.fn<(value: string) => void>();
    const [facet] = toPickFacets([{ name: "Digits", value: "digits" }], onRemove);

    facet?.onPress?.();

    expect(facet?.title).toBe("Remove Digits");
    expect(onRemove).toHaveBeenCalledExactlyOnceWith("digits");
  });
});

describe(toSingle, () => {
  it("hands over the one value, and nothing when there is none", () => {
    const onPick = vi.fn<(value: string) => void>();

    toSingle(onPick)(["a", "b"]);
    toSingle(onPick)([]);

    expect(onPick).toHaveBeenCalledExactlyOnceWith("a");
  });
});
