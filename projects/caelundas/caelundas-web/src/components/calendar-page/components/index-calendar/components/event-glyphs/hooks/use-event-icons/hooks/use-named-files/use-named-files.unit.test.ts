import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNamedFiles } from "./use-named-files";

const { toNamedFiles } = renderHook(() => useNamedFiles()).result.current;

describe(useNamedFiles, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNamedFiles());

    expect(result.current).toStrictEqual({
      toNamedFiles: expect.any(Function),
    });
  });

  describe("toNamedFiles", () => {
    it("reads a shared symbol by the event's name, in any case", () => {
      const files = ["quintuple-stellium-icon.svg"];

      expect(toNamedFiles("⭐", "Sun quintuple stellium", [])).toStrictEqual(
        files,
      );
      expect(toNamedFiles("⭐", "5 Body", [])).toStrictEqual(files);
    });

    it("keeps the files given when the name or the symbol says nothing", () => {
      const files = ["pentagram-icon.svg"];

      expect(toNamedFiles("⭐", "Quintuple", files)).toBe(files);
      expect(toNamedFiles("♀", "Venus stellium", files)).toBe(files);
    });
  });
});
