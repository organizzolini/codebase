import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";

import { useAttributeIcons } from "./use-attribute-icons";

describe(useAttributeIcons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAttributeIcons([]));

    expect(result.current).toStrictEqual({ icons: new Map() });
  });

  it("maps each root and each attribute with an icon by its id, across the facets", () => {
    const { result } = renderHook(() =>
      useAttributeIcons([
        facet({
          icon: "orbit",
          id: "body",
          name: "Body",
          values: [
            facetValue({
              count: 1,
              icon: "sun",
              id: "sun",
              name: "Sun",
            }),
            facetValue({
              count: 1,
              id: "venus",
              name: "Venus",
            }),
          ],
        }),
      ]),
    );

    expect([...result.current.icons]).toStrictEqual([
      ["body", "orbit"],
      ["sun", "sun"],
    ]);
  });
});
