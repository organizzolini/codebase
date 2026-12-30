import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useBlockedRow } from "./use-blocked-row";

import type {
  AttributeRowModel,
  AttributeView,
} from "../../../../attribute-menu.types";

describe(useBlockedRow, () => {
  it("blocks a tick past the facets a grouping may have", () => {
    const { indexAttributes } = renderHook(() => useAttributeIndex()).result
      .current;
    const { toBlockedRow } = renderHook(() => useBlockedRow()).result.current;
    const slug = SAMPLE_ATTRIBUTES[0]?.slug ?? "";
    const index = indexAttributes(SAMPLE_ATTRIBUTES);
    const row: AttributeRowModel = {
      attribute: { ...BARE_ATTRIBUTE, name: "Color", note: "", slug },
      beneath: undefined,
      blocked: undefined,
      box: "off",
      isDisabled: false,
      isExpanded: undefined,
      path: [slug],
      place: undefined,
      trail: undefined,
    };
    const view: AttributeView = {
      either: undefined,
      failed: new Set(),
      index,
      limits: undefined,
      loading: new Set(),
      picked: new Set(),
      places: new Map(),
      query: { display: [], layout: "table" },
      strip: "group",
    };

    expect(
      toBlockedRow(row, {
        ...view,
        limits: { ...view.limits, groupingFacets: 0 },
      }).blocked,
    ).toBeDefined();
    expect(toBlockedRow(row, view).blocked).toBeUndefined();
  });
});
