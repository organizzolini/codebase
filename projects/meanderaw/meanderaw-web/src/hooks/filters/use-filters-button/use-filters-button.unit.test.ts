import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FILTERS_TITLE } from "../../../components/gallery/gallery-filters/gallery-filters.constants";

import { useFiltersButton } from "./use-filters-button";

const { renderFiltersButton } = renderHook(() => useFiltersButton()).result
  .current;

describe(useFiltersButton, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFiltersButton());

    expect(result.current).toStrictEqual({
      renderFiltersButton: expect.any(Function) as unknown,
    });
  });

  describe(renderFiltersButton, () => {
    it("is labelled with the title alone when no rule is active", () => {
      expect(renderFiltersButton(0).props).toMatchObject({
        "aria-label": FILTERS_TITLE,
      });
    });

    it("counts the active rules in its label", () => {
      expect(renderFiltersButton(3).props).toMatchObject({
        "aria-label": `${FILTERS_TITLE}, 3 active`,
      });
    });
  });
});
