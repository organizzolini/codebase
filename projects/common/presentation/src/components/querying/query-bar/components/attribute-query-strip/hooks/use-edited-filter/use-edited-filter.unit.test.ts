import { renderHook, waitFor } from "@testing-library/react";
import { act } from "react";
import { describe, expect, it } from "vitest";

import { useEditedFilter } from "./use-edited-filter";

import type { QueryFilterRule } from "../../../../../query-link/components/query-language/query-language.types";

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

  it("waits for a filter whose rules are still to come", () => {
    const joined: readonly QueryFilterRule[] = [
      { either: "or-1", field: "color", operator: "IS", values: ["red"] },
    ];
    const { rerender, result } = renderHook(
      (rules) => useEditedFilter({ rules }),
      { initialProps: RULES },
    );

    act(() => {
      result.current.setEdited({ either: undefined, field: "color" });
    });
    act(() => {
      result.current.setEdited({ either: "or-1", field: "color" });
    });

    expect(result.current.editedAt).toBe(-1);

    rerender(joined);

    expect(result.current.editedAt).toBe(0);
  });

  it("drops an or that never comes once the rules change without it", () => {
    const joined: readonly QueryFilterRule[] = [
      { either: "or-1", field: "color", operator: "IS", values: ["red"] },
    ];
    const { rerender, result } = renderHook(
      (rules) => useEditedFilter({ rules }),
      { initialProps: RULES },
    );

    act(() => {
      result.current.setEdited({ either: "or-1", field: "color" });
    });
    // The same rules anew, as on any drawing.
    rerender(structuredClone(RULES));
    rerender([{ field: "color", operator: "IS", values: ["blue"] }]);
    rerender(joined);

    expect(result.current.editedAt).toBe(-1);
  });
});
