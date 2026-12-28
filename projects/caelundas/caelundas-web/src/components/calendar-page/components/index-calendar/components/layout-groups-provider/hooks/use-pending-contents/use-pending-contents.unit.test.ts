import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePendingContents } from "./use-pending-contents";

const { getPendingContents } = renderHook(() => usePendingContents()).result
  .current;

describe(usePendingContents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePendingContents());

    expect(result.current).toStrictEqual({
      getPendingContents: expect.any(Function),
    });
  });

  describe("getPendingContents", () => {
    const NONE = new Set<string>();
    const OPEN = { count: 2, failed: NONE, isOpen: true };
    const LEAF = { children: null, events: null, hasChildren: false, id: "g" };

    it("draws nothing for a closed group", () => {
      expect(getPendingContents(LEAF, { ...OPEN, isOpen: false })).toBeNull();
    });

    it("draws the events of an open leaf that has none read yet", () => {
      expect(getPendingContents(LEAF, OPEN)).toStrictEqual({
        kind: "events",
      });
    });

    it("draws nothing for a leaf with no events to read", () => {
      expect(getPendingContents(LEAF, { ...OPEN, count: 0 })).toBeNull();
    });

    it("draws groups for a group whose subgroups are not read yet", () => {
      expect(
        getPendingContents(
          { children: null, events: null, hasChildren: true, id: "g" },
          OPEN,
        ),
      ).toStrictEqual({ kind: "groups" });
    });

    it("draws nothing for a group whose subgroups are read and none", () => {
      expect(
        getPendingContents(
          { children: [], events: null, hasChildren: true, id: "g" },
          OPEN,
        ),
      ).toBeNull();
    });

    it("draws nothing for a group whose id failed and is not being retried", () => {
      expect(
        getPendingContents(LEAF, { ...OPEN, failed: new Set(["g"]) }),
      ).toBeNull();
    });
  });
});
