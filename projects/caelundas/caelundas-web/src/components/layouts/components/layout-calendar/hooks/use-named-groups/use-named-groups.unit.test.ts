import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useNamedGroups } from "./use-named-groups";

import type { UseNamedGroupsProperties } from "./use-named-groups.types";

const PROPERTIES: UseNamedGroupsProperties = {
  fields: createEventGroupFields([
    valuedAttribute({
      id: "kind",
      name: "Kind",
      values: [
        attributeValue({ count: 1, id: "kind-aspect", name: "Aspect" }),
        attributeValue({ count: 1, id: "kind-eclipse", name: "Eclipse" }),
      ],
    }),
  ]),
  grouping: { facets: ["kind"] },
  layout: "calendar-week",
  near: {
    days: ["2026-02-22", "2026-03-14"],
    events: [
      createRecord("timed", "2026-03-04T10:00:00Z", "2026-03-04T11:00:00Z"),
      // Runs through the week of 1 March.
      createRecord("weekly", "2026-02-27T10:00:00Z", "2026-03-09T10:00:00Z", [
        "Eclipse",
      ]),
    ],
  },
  read: null,
  timeZone: "UTC",
};

function readLabels(
  change: Partial<UseNamedGroupsProperties> = {},
): string[] | undefined {
  return renderHook(() =>
    useNamedGroups({ ...PROPERTIES, ...change }),
  ).result.current.groups?.map(({ label }) => label);
}

describe(useNamedGroups, () => {
  it("returns its result", () => {
    const read: UseNamedGroupsProperties["read"] = [];
    const { result } = renderHook(() =>
      useNamedGroups({ ...PROPERTIES, layout: "calendar-month", read }),
    );

    expect(result.current).toStrictEqual({ groups: read });
    expect(result.current.groups).toBe(read);
  });

  it("names every group of whole days, which open in their all-day cells and blocks", () => {
    expect(readLabels()).toStrictEqual(["Aspect", "Eclipse"]);
  });

  it.each(["calendar-day", "calendar-week"] as const)(
    "names only the All week row's in %s once the groups divide the days",
    (layout) => {
      expect(readLabels({ isDivided: true, layout })).toStrictEqual([
        "Eclipse",
      ]);
    },
  );
});
