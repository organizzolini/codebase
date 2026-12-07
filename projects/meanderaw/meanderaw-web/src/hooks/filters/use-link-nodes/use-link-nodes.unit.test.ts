import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../../testing/meanders-api";
import { createFilterFields } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.utilities";

import { useLinkNodes } from "./use-link-nodes";

import type { GalleryFilterNode } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

const { toFieldMap, toLinkNodes } = renderHook(() => useLinkNodes()).result
  .current;

const FIELDS = toFieldMap(createFilterFields(FIXTURE_CHARACTERISTICS));

describe(useLinkNodes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLinkNodes());

    expect(result.current).toStrictEqual({
      toFieldMap: expect.any(Function) as unknown,
      toLinkNodes: expect.any(Function) as unknown,
      toLinkRule: expect.any(Function) as unknown,
    });
  });

  describe(toFieldMap, () => {
    it("indexes the fields by key", () => {
      expect(FIELDS.get("junctionCount")?.label).toBe("Junction count");
    });
  });

  describe(toLinkNodes, () => {
    it("keeps the finished rules and drops the empty ones", () => {
      const nodes: GalleryFilterNode[] = [
        {
          id: "a",
          operator: "lt",
          path: ["path", "junctionCount"],
          type: "rule",
          value: 4,
        },
        {
          id: "b",
          operator: "gte",
          path: ["path", "junctionCount"],
          type: "rule",
          value: undefined,
        },
      ];

      expect(toLinkNodes(nodes, FIELDS)).toStrictEqual([
        { field: "junctionCount", operator: "lt", value: 4 },
      ]);
    });
  });
});
