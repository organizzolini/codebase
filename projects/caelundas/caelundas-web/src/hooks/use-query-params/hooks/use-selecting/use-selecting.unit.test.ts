import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSelecting } from "./use-selecting";

import type { QueryParameters } from "../../use-query-params.types";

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
});
