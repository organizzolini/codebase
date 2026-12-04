import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePaging } from "./use-paging";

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
  page: 2,
  "page.size": 50,
}));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: { select: (search: QueryParameters) => unknown }) =>
    options.select(SEARCH)) as never,
}));

describe(usePaging, () => {
  it("reads its link keys and writes its changes", () => {
    const { result } = renderHook(() => usePaging());

    result.current.handlePageChange(3);

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.search({ fold: "group" })).toStrictEqual({
      fold: "group",
      page: 3,
    });
    expect(result.current).toMatchObject({ page: 2, size: 50 });
  });
});
