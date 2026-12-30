import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";

import { useAttributeIcons } from "./use-attribute-icons";

describe(useAttributeIcons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAttributeIcons([]));

    expect(result.current).toStrictEqual({ icons: new Map() });
  });

  it("maps each root and each attribute with an icon by its id, across the attributes", () => {
    const { result } = renderHook(() =>
      useAttributeIcons([
        valuedAttribute({
          icon: "orbit",
          id: "body",
          name: "Body",
          values: [
            attributeValue({
              count: 1,
              icon: "sun",
              id: "sun",
              name: "Sun",
            }),
            attributeValue({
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
