import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagOption } from "./use-tag-option";

import type { EventFilterOption } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

const { readAlsoUnder, readDepth, readFolder, readName } = renderHook(() =>
  useTagOption(),
).result.current;

const PLAIN: EventFilterOption = { label: "Plain", value: "plain" };
const TAG: EventFilterOption = {
  data: { alsoUnder: ["Benefic"], depth: 2, name: "Venus" },
  label: "Venus label",
  value: "venus",
};

describe(useTagOption, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagOption());

    expect(result.current).toStrictEqual({
      readAlsoUnder: expect.any(Function),
      readDepth: expect.any(Function),
      readFolder: expect.any(Function),
      readName: expect.any(Function),
    });
  });

  it("reads a tag's depth, and 0 for an option with none", () => {
    expect(readDepth(TAG)).toBe(2);
    expect(readDepth(PLAIN)).toBe(0);
  });

  it("reads a tag's own name, else its label", () => {
    expect(readName(TAG)).toBe("Venus");
    expect(readName(PLAIN)).toBe("Plain");
  });

  it("reads the other parents of a tag listed under several", () => {
    expect(readAlsoUnder(TAG)).toStrictEqual(["Benefic"]);
    expect(readAlsoUnder(PLAIN)).toStrictEqual([]);
  });

  it("reads a folder mark", () => {
    expect(readFolder({ ...PLAIN, data: { folder: true } })).toBe(true);
    expect(readFolder(PLAIN)).toBe(false);
  });
});
