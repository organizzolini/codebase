import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  emptyStore,
  mergePages,
} from "../use-group-facet-store/calendar-group-store.utilities";

import { useFacetMerging } from "./use-facet-merging";

import type {
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../../../calendar-frame/events-api.types";

const { pruneOpenIds } = renderHook(() => useFacetMerging()).result.current;

const EVENTS: EventPageRead = {
  events: [],
  page: { count: 1, page: 1, size: 100, total: 0 },
};

/**
 * One page of a facet that holds every group it has.
 */
function facet(parent: string, nodes: GroupNodeRead[]): GroupPageRead {
  return {
    nodes,
    page: { count: 1, page: 1, size: 100, total: nodes.length },
    parent,
  };
}

/**
 * One group as the API answers it.
 */
function node(id: string, hasChildren: boolean, events = false): GroupNodeRead {
  return {
    count: 1,
    events: events ? EVENTS : null,
    hasChildren,
    id,
    key: id,
    label: id,
    level: 0,
  };
}

/**
 * The ids left once a parent's facet has loaded every child it has.
 */
function pruneChildren(
  ids: readonly string[],
  parent: string,
  childIds: readonly string[],
): string[] {
  const children = childIds.map((id) => node(id, false));

  return pruneOpenIds(
    new Set(ids),
    new Map([[parent, facet(parent, children)]]),
  );
}

describe(useFacetMerging, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFacetMerging());

    expect(result.current).toStrictEqual({
      mergeFacets: expect.any(Function),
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

    it("drops an id that is absent when the parent is the top facet", () => {
      expect(
        pruneChildren(["/0:Body", "/0:Gone"], "", ["/0:Body"]),
      ).toStrictEqual(["/0:Body"]);
    });
  });

  describe("a group open in places that read their own events", () => {
    const store = mergePages(emptyStore("k"), [
      facet("", [node("/0:a", true), node("/0:b", false)]),
    ]);

    it("drops it in every place once its facet lacks it", () => {
      expect(
        pruneOpenIds(new Set(["2026-03/0:b", "2026-03/0:gone"]), store.facets),
      ).toStrictEqual(["2026-03/0:b"]);
    });
  });
});
