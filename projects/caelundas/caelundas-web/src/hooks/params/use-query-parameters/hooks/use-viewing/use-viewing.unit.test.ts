import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { useViewing } from "./use-viewing";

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

describe(useViewing, () => {
  it("reads its link keys and writes its changes", () => {
    const { result } = renderHook(() => useViewing());

    result.current.handleViewSelect({
      filter: EMPTY_EVENT_FILTER,
      group: undefined,
      sort: undefined,
    });

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.search({ fold: "group" })).toStrictEqual({
      filter: EMPTY_EVENT_FILTER,
      fold: "group",
      group: undefined,
      page: undefined,
      sort: undefined,
    });
    expect(result.current.handleViewSelect).toBeTypeOf("function");
  });
});
