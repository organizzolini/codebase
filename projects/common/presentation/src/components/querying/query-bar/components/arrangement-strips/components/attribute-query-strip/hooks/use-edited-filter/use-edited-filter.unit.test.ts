import { renderHook, waitFor } from "@testing-library/react";
import { act } from "react";
import { describe, expect, it } from "vitest";

import { useEditedFilter } from "./use-edited-filter";

import type { QueryFilterRule } from "../../../../../../query-bar.types";

const RULES: readonly QueryFilterRule[] = [
  { field: "color", operator: "IS", values: ["red"] },
];

describe(useEditedFilter, () => {
  it("holds the open filter until its rule goes", async () => {
    const { rerender, result } = renderHook(
      (rules) => useEditedFilter({ rules }),
      {
        initialProps: RULES,
      },
    );

    expect(result.current.editedAt).toBe(-1);

    act(() => {
      result.current.setEdited({ either: undefined, field: "color" });
    });

    expect(result.current.editedAt).toBe(0);

    rerender([]);

    expect(result.current.editedAt).toBe(-1);

    // Closed, so the rule coming back does not reopen it.
    await waitFor(() => {
      rerender(RULES);

      expect(result.current.editedAt).toBe(-1);
    });
  });
});
