import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";

import { useTagIcons } from "./use-tag-icons";

describe(useTagIcons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagIcons([]));

    expect(result.current).toStrictEqual({ icons: new Map() });
  });

  it("maps each root and each tag with an icon by its id, across the facets", () => {
    const { result } = renderHook(() =>
      useTagIcons([
        facet({
          icon: "orbit",
          id: "body",
          name: "Body",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              icon: "sun",
              id: "sun",
              name: "Sun",
              names: ["Sun"],
              path: "sun",
            }),
            facetValue({
              count: 1,
              depth: 1,
              id: "venus",
              name: "Venus",
              names: ["Venus"],
              path: "venus",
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
