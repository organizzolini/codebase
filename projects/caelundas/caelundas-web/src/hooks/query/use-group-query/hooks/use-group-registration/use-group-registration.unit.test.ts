import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGroupRegistration } from "./use-group-registration";

import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { LayoutGroupsAction } from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.types";

const GROUPS: LoadedGroup[] = [
  {
    children: [],
    columnCounts: [],
    count: 1,
    events: null,
    hasChildren: false,
    id: "/0:a",
    key: "a",
    label: "a",
    level: 0,
  },
];

describe(useGroupRegistration, () => {
  it("registers the groups, and the same read again, but starts over when the read differs", () => {
    const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();
    const { rerender } = renderHook(
      ({ days }) =>
        useGroupRegistration({ dispatch, groups: GROUPS, query: { days } }),
      {
        initialProps: {
          days: ["2026-03-01", "2026-03-31"] as readonly [string, string],
        },
      },
    );

    rerender({ days: ["2026-03-01", "2026-03-31"] });
    rerender({ days: ["2026-04-01", "2026-04-30"] });

    expect(dispatch.mock.calls.map(([action]) => action.type)).toStrictEqual([
      "register",
      "reset",
    ]);
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ groupIds: ["/0:a"] }),
    );
  });
});
