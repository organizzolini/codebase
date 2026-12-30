import { renderHook } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { findFixtureAttributes } from "../../../../../../../../../testing/calendar/calendar-attributes";
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useAttributeIndex } from "./use-attribute-index";

import type { AttributeIndex } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

const { createAttributeIndex } = renderHook(() => useAttributeIndex()).result
  .current;

let ATTRIBUTES: AttributeIndex = { fieldByValue: new Map(), nodes: new Map() };

describe(useAttributeIndex, () => {
  beforeAll(async () => {
    ATTRIBUTES = createAttributeIndex(
      createEventGroupFields(await findFixtureAttributes()),
    );
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useAttributeIndex());

    expect(result.current).toStrictEqual({
      createAttributeIndex: expect.any(Function),
    });
  });

  describe("createAttributeIndex", () => {
    it("lists each field over its values, in rank order", () => {
      expect(ATTRIBUTES.nodes.get("body")?.children).toStrictEqual([
        "body-sun",
        "body-mercury",
        "body-venus",
        "body-mars",
        "body-saturn",
      ]);
      expect(ATTRIBUTES.nodes.get("body-mars")?.children).toStrictEqual([]);
      expect(ATTRIBUTES.fieldByValue.get("body-mars")).toBe("body");
    });
  });
});
