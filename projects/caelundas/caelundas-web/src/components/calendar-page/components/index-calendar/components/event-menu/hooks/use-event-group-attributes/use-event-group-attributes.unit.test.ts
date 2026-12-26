import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useEventGroupAttributes } from "./use-event-group-attributes";

const { pluralize, summarizeAttributes } = renderHook(() =>
  useEventGroupAttributes(),
).result.current;

const [BODY] = createEventGroupFields([
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({ count: 1, id: "body-sun", name: "Sun" }),
      facetValue({ count: 1, id: "body-mars", name: "Mars" }),
      facetValue({ count: 1, id: "body-venus", name: "Venus" }),
    ],
  }),
]);

if (BODY === undefined) {
  throw new Error("The fixture has a field.");
}

describe(useEventGroupAttributes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventGroupAttributes());

    expect(result.current).toStrictEqual({
      pluralize: expect.any(Function),
      summarizeAttributes: expect.any(Function),
    });
  });

  describe(pluralize, () => {
    it("changes a consonant and y to ies, and adds an s otherwise", () => {
      expect(pluralize("Body")).toBe("Bodies");
      expect(pluralize("Planet")).toBe("Planets");
      expect(pluralize("Day")).toBe("Days");
    });
  });

  describe(summarizeAttributes, () => {
    it("names one value by itself, with its name listed", () => {
      expect(summarizeAttributes(BODY, ["body-mars"])).toMatchObject({
        icon: { props: { id: "body-mars", label: "Body / Mars" } },
        label: "Mars",
        names: ["Mars"],
      });
    });

    it("counts several values out of the field's, under its icon, in rank order", () => {
      expect(
        summarizeAttributes(BODY, ["body-venus", "body-sun"]),
      ).toStrictEqual({
        icon: BODY.icon,
        label: "2 of 3 Bodies",
        names: ["Sun", "Venus"],
      });
    });

    it("says nothing when the facet has none of the values", () => {
      expect(summarizeAttributes(BODY, ["body-pluto"])).toBeUndefined();
      expect(summarizeAttributes(BODY, [])).toBeUndefined();
    });
  });
});
