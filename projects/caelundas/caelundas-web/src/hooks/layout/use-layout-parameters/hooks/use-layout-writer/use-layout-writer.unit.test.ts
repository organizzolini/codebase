import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutWriter } from "./use-layout-writer";

import type { LayoutChange } from "../../use-layout-parameters.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: LayoutChange) => LayoutChange;
    }) => Promise<void>
  >(),
);

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
}));

describe(useLayoutWriter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutWriter());

    expect(result.current).toStrictEqual({ write: expect.any(Function) });
  });

  it("writes the change over the link as it was, as a new entry", () => {
    const { result } = renderHook(() => useLayoutWriter());

    result.current.write({ layout: "week", page: undefined });

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.replace).toBe(false);
    expect(
      options?.search({
        layout: "month",
        "layout.end": "2026-03-07",
        page: 3,
      }),
    ).toStrictEqual({
      layout: "week",
      "layout.end": "2026-03-07",
      page: undefined,
    });
  });

  it("replaces the entry when asked", () => {
    const { result } = renderHook(() => useLayoutWriter());

    result.current.write({ "layout.compare": true }, true);

    expect(navigate.mock.lastCall?.[0].replace).toBe(true);
  });
});
