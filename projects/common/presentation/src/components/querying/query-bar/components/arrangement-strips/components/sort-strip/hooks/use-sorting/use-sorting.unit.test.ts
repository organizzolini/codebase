import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { QuerySortLevel } from "../../../../../../query-bar.types";
import { useSorting } from "./use-sorting";

const { toPickedLevels } = renderHook(() => useSorting()).result.current;

// 🔐 Private Constants

const DIGITS: QuerySortLevel = { field: "digits", order: "DESCENDING" };

const STANDING: QuerySortLevel = { field: "number", order: "ASCENDING" };

const CONTEXT = {
  exclusiveSorts: [["number", "name", "size"]],
  levels: [DIGITS, STANDING],
  standing: STANDING,
};

describe("sort-strip utilities", () => {
  describe(toPickedLevels, () => {
    it("adds several, keeping the last of an exclusive set", () => {
      expect(
        toPickedLevels(["digits", "number", "name", "parity", "size"], CONTEXT),
      ).toStrictEqual([
        DIGITS,
        { field: "parity", order: "ASCENDING" },
        { field: "size", order: "ASCENDING" },
      ]);
    });

    it("adds relevance best first", () => {
      const context = {
        exclusiveSorts: undefined,
        levels: [],
        standing: undefined,
      };

      expect(toPickedLevels(["relevance"], context)).toStrictEqual([
        { field: "relevance", order: "DESCENDING" },
      ]);
    });

    it("clears several, the default among them", () => {
      expect(toPickedLevels([], CONTEXT)).toStrictEqual([]);
    });

    it("leaves a default unpicked alone as the default", () => {
      expect(toPickedLevels(["digits"], CONTEXT)).toBeUndefined();
    });
  });
});
