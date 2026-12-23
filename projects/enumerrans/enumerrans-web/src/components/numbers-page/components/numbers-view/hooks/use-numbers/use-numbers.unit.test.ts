import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveNumbersApi } from "../../../../../../../testing/api/numbers-api";

import { useNumbers } from "./use-numbers";

import type { NumbersState } from "../../../../numbers-page.types";

const VALUE: NumbersState = { display: [], layout: "list" };

describe(useNumbers, () => {
  it("returns its result", async () => {
    serveNumbersApi();
    const onTotal = vi.fn<(total: number) => void>();

    const { result } = renderHook(() =>
      useNumbers({ onTotal, path: [], value: VALUE }),
    );

    await waitFor(() => {
      expect(result.current.total).toBe(3);
    });
    expect(result.current).toStrictEqual({
      error: undefined,
      isLoading: false,
      retry: expect.any(Function),
      rows: expect.any(Array),
      total: 3,
    });
    expect(onTotal).toHaveBeenCalledWith(3);
  });
});
