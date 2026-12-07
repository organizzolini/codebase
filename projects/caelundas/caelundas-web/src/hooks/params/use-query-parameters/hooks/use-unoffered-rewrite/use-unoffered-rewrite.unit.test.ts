import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useUnofferedRewrite } from "./use-unoffered-rewrite";

import type { QueryParameters } from "../../use-query-parameters.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: QueryParameters) => QueryParameters;
    }) => Promise<void>
  >(),
);

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: (() => undefined) as never,
}));

describe(useUnofferedRewrite, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useUnofferedRewrite(undefined));

    expect(result.current).toStrictEqual({});
  });

  it("rewrites the link in place when a tag is left out", () => {
    renderHook(() => useUnofferedRewrite({ sort: undefined }));

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.replace).toBe(true);
    expect(
      options?.search({ sort: [{ direction: "asc", key: "name" }] }),
    ).toMatchObject({ sort: undefined });
  });

  it("leaves the link alone when nothing is left out", () => {
    navigate.mockClear();

    renderHook(() => useUnofferedRewrite(undefined));

    expect(navigate).not.toHaveBeenCalled();
  });
});
