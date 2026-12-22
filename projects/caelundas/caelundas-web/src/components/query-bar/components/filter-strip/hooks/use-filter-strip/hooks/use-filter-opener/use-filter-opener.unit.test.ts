import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { filterGroup } from "../../../../../../../../../testing/event-filters";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";
import { useFilterCascader } from "../use-filter-cascader/use-filter-cascader";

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
          names: ["Aries"],
          path: "aries",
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
        onChange: vi.fn<() => void>(),
        query: filterGroup("and"),
      }),
    );

    expect(result.current).toStrictEqual({
      branchTags: true,
      cascade: false,
      defaultExpanded: expect.any(Array),
      items: expect.any(Array),
      multiple: true,
      onValueChange: expect.any(Function),
      parentBoxes: true,
      placeholder: "Filter by...",
      selectable: expect.any(Function),
      value: expect.any(Array),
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
        onChange,
        query: filterGroup("and"),
      }),
    );

    result.current.onValueChange(["tag:tag-sign|tag-aries"]);

    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
