import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { useFacetTree } from "../../../../../../hooks/use-facet-tree/use-facet-tree";
import { useQueryStripFacet } from "../../../../../../hooks/use-query-strip-facet/use-query-strip-facet";
import { useGroupStripLevels } from "../use-group-strip-levels/use-group-strip-levels";
import { useGroupStripReplace } from "../use-group-strip-replace/use-group-strip-replace";

import { useGroupFacets } from "./use-group-facets";

const FACETS = [
  facet({
    id: "type",
    name: "Type",
    values: [facetValue({ count: 1, id: "type_aspect", name: "Aspect" })],
  }),
];

const { fields, items } = renderHook(() =>
  useFacetTree({ capability: "group", facets: FACETS }),
).result.current;
const GROUPING = [{ field: "tag:type" }];
const MENUS = renderHook(() => useQueryStripFacet()).result.current;
const REPLACE = renderHook(() => useGroupStripReplace()).result.current;
const LEVELS_API = renderHook(() => useGroupStripLevels()).result.current;

describe(useGroupFacets, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(
      () =>
        useGroupFacets({
          fields,
          grouping: GROUPING,
          isDefault: true,
          items,
          layout: "table",
          levelsApi: LEVELS_API,
          menus: MENUS,
          onChange: vi.fn<() => void>(),
          replace: REPLACE,
        }),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      facets: [expect.objectContaining({ label: "Type" })],
      hint: undefined,
      menu: expect.objectContaining({ value: [] }),
      names: ["Type"],
    });
  });
});
