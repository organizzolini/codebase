import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSelecting } from "./use-selecting";

import type { QueryParameters } from "../../use-query-parameters.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: QueryParameters) => QueryParameters;
    }) => Promise<void>
  >(),
);
const SEARCH: QueryParameters = vi.hoisted(() => ({
  "select.columns": ["name"],
}));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: { select: (search: QueryParameters) => unknown }) =>
    options.select(SEARCH)) as never,
}));

describe(useSelecting, () => {
  it("reads its link keys and writes its changes", () => {
    const { result } = renderHook(() => useSelecting());

    result.current.handleMetricsChange(["events"]);

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.search({})).toStrictEqual({
      "select.metrics": ["events"],
    });
    expect(result.current.columns).toStrictEqual(["name"]);
  });

  it("drops an empty metrics list for the layout's defaults", () => {
    const { result } = renderHook(() => useSelecting());

    result.current.handleMetricsChange([]);

    expect(navigate.mock.lastCall?.[0].search({})).toStrictEqual({
      "select.metrics": undefined,
    });
  });

  it("writes the columns, takes the first page back and drops the sorts of a hidden column", () => {
    const sort = [
      { direction: "asc", key: "name" },
      { direction: "desc", key: "duration" },
    ] as const;
    const { result } = renderHook(() => useSelecting());

    result.current.handleColumnsChange(["name", "start"]);

    expect(
      navigate.mock.lastCall?.[0].search({ page: 3, sort: [...sort] }),
    ).toStrictEqual({
      page: undefined,
      "select.columns": ["name", "start"],
      sort: [sort[0]],
    });
  });
});
