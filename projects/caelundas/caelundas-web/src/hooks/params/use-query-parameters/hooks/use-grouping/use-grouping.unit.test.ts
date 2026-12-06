import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGrouping } from "./use-grouping";

import type { QueryParameters } from "../../use-query-parameters.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: QueryParameters) => QueryParameters;
    }) => Promise<void>
  >(),
);
const SEARCH: QueryParameters = vi.hoisted(() => ({}));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: { select: (search: QueryParameters) => unknown }) =>
    options.select(SEARCH)) as never,
}));

describe(useGrouping, () => {
  it("reads its link keys and writes its changes", () => {
    const { result } = renderHook(() => useGrouping());

    result.current.handleGroupingChange([]);

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.search({ page: 2 })).toStrictEqual({
      group: undefined,
      page: undefined,
    });
    expect(result.current).toMatchObject({ grouping: [], isDefault: true });
  });
});
