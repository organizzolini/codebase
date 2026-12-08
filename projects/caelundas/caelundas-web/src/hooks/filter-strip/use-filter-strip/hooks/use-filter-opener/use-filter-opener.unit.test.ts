import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { filterGroup } from "../../../../../../testing/event-filters";
import { useFilterCascader } from "../../../../query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader";
import { useEventFilterFields } from "../../../use-event-filter-fields/use-event-filter-fields";

import { useFilterOpener } from "./use-filter-opener";

const CASCADER = renderHook(() => useFilterCascader()).result.current;
const FIELDS = renderHook(() =>
  useEventFilterFields().createEventFilterFields([
    facet({
      id: "tag-sign",
      name: "Sign",
      values: [
        facetValue({
          count: 3,
          depth: 1,
          id: "tag-aries",
          name: "Aries",
          path: "Aries",
        }),
      ],
    }),
  ]),
).result.current;

describe(useFilterOpener, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useFilterOpener({
        cascader: CASCADER,
        fields: FIELDS,
        offered: FIELDS,
        onChange: vi.fn<() => void>(),
        query: filterGroup("and"),
      }),
    );

    expect(result.current).toMatchObject({
      multiple: true,
      placeholder: "Filter by...",
      verb: "Filter",
    });
    expect(result.current.items.length).toBeGreaterThan(0);
  });

  it("writes a rule for a value ticked", () => {
    const onChange = vi.fn<(query: unknown) => void>();
    const { result } = renderHook(() =>
      useFilterOpener({
        cascader: CASCADER,
        fields: FIELDS,
        offered: FIELDS,
        onChange,
        query: filterGroup("and"),
      }),
    );

    result.current.onValueChange(["tag:tag-sign|tag-aries"]);

    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
