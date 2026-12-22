import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { ResultsContext } from "../../numbers-page.constants";

import { useHeadingPaging } from "./use-heading-paging";

import type { Results } from "../../numbers-page.types";
import type { QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

const VALUE: QueryState = { display: [], layout: "list" };

describe(useHeadingPaging, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useHeadingPaging(VALUE, ["parity/even"]),
    );

    expect(result.current).toStrictEqual({ paginate: expect.any(Function) });
  });

  it("notes the heading to keep in view, only for another size", () => {
    const results: Results = {
      drawn: new Map(),
      kept: new Set(),
      levels: new Map(),
      numbers: new Map(),
    };
    const { result } = renderHook(
      () => useHeadingPaging(VALUE, ["parity/even"]),
      {
        wrapper: ({ children }: { children: ReactNode }) =>
          createElement(ResultsContext, { value: results }, children),
      },
    );

    result.current.paginate({ page: 2, size: 50 });

    expect([...results.kept]).toStrictEqual([]);

    result.current.paginate({ page: 1, size: 25 });

    expect([...results.kept]).toStrictEqual(["parity/even"]);
  });
});
