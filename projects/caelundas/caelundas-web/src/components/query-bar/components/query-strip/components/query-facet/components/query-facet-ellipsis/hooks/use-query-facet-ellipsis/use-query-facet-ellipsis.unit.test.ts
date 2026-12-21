import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryFacetEllipsis } from "./use-query-facet-ellipsis";

import type { QueryFacetEllipsisOptionModel } from "./use-query-facet-ellipsis.types";

const keysOf = (
  capabilities: Parameters<typeof useQueryFacetEllipsis>[0],
): readonly QueryFacetEllipsisOptionModel[] =>
  renderHook(() => useQueryFacetEllipsis(capabilities)).result.current.options;

describe(useQueryFacetEllipsis, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryFacetEllipsis({}));

    expect(result.current).toStrictEqual({ options: expect.any(Array) });
  });

  it("lists the always-shown options disabled when no handler is given", () => {
    const options = keysOf({});

    expect(options.map(({ key }) => key)).toStrictEqual([
      "move-left",
      "move-right",
      "only",
      "fold",
      "remove",
    ]);
    expect(options.every(({ disabled }) => disabled)).toBe(true);
  });

  it("enables an option that has a handler", () => {
    const onRemove = vi.fn();
    const remove = keysOf({ onRemove }).find(({ key }) => key === "remove");

    expect(remove?.disabled).toBe(false);

    remove?.onSelect?.();

    expect(onRemove).toHaveBeenCalledExactlyOnceWith();
  });

  it("shows collapse and expand all only with handlers", () => {
    const options = keysOf({
      onCollapseAll: vi.fn(),
      onExpandAll: vi.fn(),
    });

    expect(options.map(({ key }) => key).slice(0, 2)).toStrictEqual([
      "collapse-all",
      "expand-all",
    ]);
  });

  it("shows reverse only with a handler, named by where it turns", () => {
    expect(keysOf({}).some(({ key }) => key === "reverse")).toBe(false);
    expect(
      keysOf({ onReverse: vi.fn(), reverseTo: "DESC" }).find(
        ({ key }) => key === "reverse",
      )?.label,
    ).toBe("Descending");
    expect(
      keysOf({ onReverse: vi.fn() }).find(({ key }) => key === "reverse")
        ?.label,
    ).toBe("Reverse");
  });
});
