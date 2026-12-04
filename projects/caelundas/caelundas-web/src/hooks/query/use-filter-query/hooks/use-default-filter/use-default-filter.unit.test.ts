import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../testing/event-filters";
import { EMPTY_EVENT_FILTER } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_PRESET_ID } from "../../../../../components/calendar-query/calendar-filters/components/presets/presets.constants";

import { useDefaultFilter } from "./use-default-filter";

const { getDefaultFilter } = renderHook(() => useDefaultFilter()).result
  .current;

describe(useDefaultFilter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDefaultFilter());

    expect(result.current).toStrictEqual({
      getDefaultFilter: expect.any(Function) as unknown,
    });
  });

  it("answers the default preset's filter", () => {
    const filter = filterGroup("and", fieldRule("hour", "between", [22, 23]));

    expect(
      getDefaultFilter([
        {
          description: "The events most worth a look.",
          filter,
          id: DEFAULT_PRESET_ID,
          name: "Highlights",
        },
      ]),
    ).toBe(filter);
  });

  it("answers no filter when the data has no default preset", () => {
    expect(getDefaultFilter([])).toBe(EMPTY_EVENT_FILTER);
  });
});
