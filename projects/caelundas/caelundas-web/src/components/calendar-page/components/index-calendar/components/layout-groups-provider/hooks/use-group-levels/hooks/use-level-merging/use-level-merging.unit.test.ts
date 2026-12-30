import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  level,
  node,
} from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-group-levels";
import {
  emptyStore,
  mergePages,
} from "../use-group-level-store/calendar-group-store.utilities";

import { useLevelMerging } from "./use-level-merging";

const { pruneOpenIds } = renderHook(() => useLevelMerging()).result.current;

/**
 * The ids left once a parent's level has loaded every child it has.
 */
function pruneChildren(
  ids: readonly string[],
  parent: string,
  childIds: readonly string[],
): string[] {
  const children = childIds.map((id) => node(id, false));

  return pruneOpenIds(
    new Set(ids),
    new Map([[parent, level(parent, children)]]),
  );
}

describe(useLevelMerging, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelMerging());

    expect(result.current).toStrictEqual({
      mergeLevels: expect.any(Function),
      pruneOpenIds: expect.any(Function),
    });
  });

  describe("pruneOpenChildren", () => {
    it("drops an open id under the parent that its loaded children lack", () => {
      expect(
        pruneChildren(
          ["/0:Body", "/0:Body/1:Sign", "/0:Body/1:Gone"],
          "/0:Body",
          ["/0:Body/1:Sign"],
        ),
      ).toStrictEqual(["/0:Body", "/0:Body/1:Sign"]);
    });

    it("leaves the ids under other parents as they are", () => {
      expect(
        pruneChildren(["/0:Type/1:Gone", "/0:Body/1:Sign"], "/0:Body", []),
      ).toStrictEqual(["/0:Type/1:Gone"]);
    });

    it("drops an id that is absent when the parent is the top level", () => {
      expect(
        pruneChildren(["/0:Body", "/0:Gone"], "", ["/0:Body"]),
      ).toStrictEqual(["/0:Body"]);
    });
  });

  describe("a group open in places that read their own events", () => {
    const store = mergePages(emptyStore("k"), [
      level("", [node("/0:a", true), node("/0:b", false)]),
    ]);

    it("drops it in every place once its level lacks it", () => {
      expect(
        pruneOpenIds(new Set(["2026-03/0:b", "2026-03/0:gone"]), store.levels),
      ).toStrictEqual(["2026-03/0:b"]);
    });
  });
});
