import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useFolding } from "./use-folding";

import type { QueryParameters } from "../../use-query-parameters.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: QueryParameters) => QueryParameters;
    }) => Promise<void>
  >(),
);
const SEARCH: QueryParameters = vi.hoisted(() => ({ fold: "sort" }));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: { select: (search: QueryParameters) => unknown }) =>
    options.select(SEARCH)) as never,
}));

describe(useFolding, () => {
  it("reads its link keys and writes its changes", () => {
    const { result } = renderHook(() => useFolding());

    result.current.handleFoldChange("select,group");

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.replace).toBe(true);
    expect(options?.search({})).toStrictEqual({ fold: "select,group" });
    expect(result.current.fold).toBe("sort");
  });

  it("leaves the key out when no strip is folded", () => {
    const { result } = renderHook(() => useFolding());

    result.current.handleFoldChange(undefined);

    expect(navigate.mock.lastCall?.[0].search({})).toStrictEqual({
      fold: undefined,
    });

    result.current.handleFoldChange("");

    expect(navigate.mock.lastCall?.[0].search({})).toStrictEqual({
      fold: undefined,
    });
  });
});
