import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useKeptGroups } from "./use-kept-groups";

import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

const GROUP: LoadedGroup = {
  children: [],
  count: 1,
  events: null,
  hasChildren: false,
  id: "a",
  key: "a",
  label: "A",
  level: 0,
};

describe(useKeptGroups, () => {
  it("gives none before any groups were read", () => {
    const { result } = renderHook(() => useKeptGroups(null));

    expect(result.current).toStrictEqual({ groups: null });
  });

  it("gives the groups read, then the last ones while a new read is pending", () => {
    const { rerender, result } = renderHook(
      ({ read }: { read: null | readonly LoadedGroup[] }) =>
        useKeptGroups(read),
      { initialProps: { read: null as null | readonly LoadedGroup[] } },
    );

    rerender({ read: [GROUP] });

    expect(result.current.groups).toStrictEqual([GROUP]);

    rerender({ read: null });

    expect(result.current.groups).toStrictEqual([GROUP]);
  });
});
