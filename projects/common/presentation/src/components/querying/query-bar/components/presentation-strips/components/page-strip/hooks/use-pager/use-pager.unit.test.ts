import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG, EMPTY_QUERY } from "../../../../../../query-bar.fixtures";

import { usePager } from "./use-pager";

import type { QueryState } from "../../../../../../query-bar.types";

const { toPager } = renderHook(() => usePager()).result.current;

describe("page-strip utilities", () => {
  describe("toPager", () => {
    it("starts at the first page of the default size and names a move", () => {
      const onChange = vi.fn<(next: QueryState) => void>();
      const pager = toPager({
        catalog: CATALOG,
        onChange,
        total: 120,
        value: EMPTY_QUERY,
      });

      expect(pager).toMatchObject({ page: 1, size: 50, total: 120 });

      pager.onChange({ page: 2, size: 50 });

      expect(onChange).toHaveBeenCalledExactlyOnceWith({
        ...EMPTY_QUERY,
        pagination: { page: 2, size: 50 },
      });
    });
  });
});
