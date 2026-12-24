import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { fieldRule } from "../../../../../../../../../testing/event-filters";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";
import { useFilterCascader } from "../use-filter-cascader/use-filter-cascader";

import { useFilterValue } from "./use-filter-value";

import type { EventFilterField } from "../../../use-filter-query/event-filters.types";

const CASCADER = renderHook(() => useFilterCascader()).result.current;
const { createValueMenu, createValueSegment } = renderHook(() =>
  useFilterValue({ cascader: CASCADER }),
).result.current;
const FIELDS = renderHook(() =>
  useEventFilterFields().createEventFilterFields([
    facet({
      id: "tag-sign",
      name: "Sign",
      values: [
        facetValue({
          count: 3,
          id: "tag-aries",
          name: "Aries",
        }),
      ],
    }),
    facet({
      id: "tag-dignity",
      name: "Dignity",
      values: [
        facetValue({
          count: 1,
          id: "tag-rulership",
          isFilterable: false,
          name: "Rulership",
        }),
      ],
    }),
  ]),
).result.current;

function fieldOf(id: string): EventFilterField {
  const found = FIELDS.find((field) => field.id === id);

  if (found === undefined) {
    throw new Error(`No field ${id}`);
  }

  return found;
}

const SIGN = fieldOf("tag:tag-sign");
const WEEKDAY = fieldOf("weekday");
const HOUR = fieldOf("hour");
const DATE = fieldOf("date");

describe(useFilterValue, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterValue({ cascader: CASCADER }));

    expect(result.current).toStrictEqual({
      createValueMenu: expect.any(Function),
      createValueSegment: expect.any(Function),
    });
  });

  it("makes the tree of a field's values with the picked ones ticked and no rule needed", () => {
    const apply = vi.fn<(value: unknown) => void>();
    const menu = createValueMenu(WEEKDAY, ["1"], apply);

    expect(menu.placeholder).toBe("Search weekdays...");
    expect(menu.items).toHaveLength(7);
    expect(menu.value).toStrictEqual(["weekday|1"]);

    menu.onValueChange(["weekday|1", "weekday|2"]);

    expect(apply).toHaveBeenCalledExactlyOnceWith(["1", "2"]);
  });

  it("asks the search of a tag root by the plural of its name, in lowercase", () => {
    const menu = createValueMenu(SIGN, [], vi.fn<() => void>());

    expect(menu.placeholder).toBe("Search signs...");
  });

  it("lists a tag field's own row over its values, and writes the field's one key", () => {
    const apply = vi.fn<(value: unknown) => void>();
    const menu = createValueMenu(SIGN, [], apply);

    expect(menu.items.map((item) => item.value)).toStrictEqual([
      "tag:tag-sign|tag-sign",
    ]);
    expect(menu.defaultExpanded).toContain("tag:tag-sign|tag-sign");

    menu.onValueChange(["tag:tag-sign|tag-sign"]);

    expect(apply).toHaveBeenCalledExactlyOnceWith(["tag-sign"]);
  });

  it("reads a pick of the whole field by the field's name, never a count", () => {
    expect(
      createValueSegment(
        fieldRule("tag:tag-sign", "is_any_of", ["tag-sign"]),
        SIGN,
        vi.fn<() => void>(),
      )?.label,
    ).toBe("Sign");
  });

  it("names a pick, one by its label and several by their count, and asks for one when none", () => {
    const apply = vi.fn<() => void>();
    const label = (value: unknown): string | undefined =>
      createValueSegment(
        fieldRule("tag:tag-sign", "is_any_of", value as string[]),
        SIGN,
        apply,
      )?.label;

    expect(label(["tag-aries"])).toBe("Aries");
    expect(label(["tag-aries", "tag-x"])).toBe("2 selected");
    expect(label(null)).toBe("Select...");
  });

  it("names a pick the Filter menu leaves out by its tag's name", () => {
    const segment = createValueSegment(
      fieldRule("tag:tag-dignity", "is_any_of", ["tag-rulership"]),
      fieldOf("tag:tag-dignity"),
      vi.fn<() => void>(),
    );

    expect(segment?.label).toBe("Rulership");
  });

  it("opens a tree named for the field that picks the values it writes", () => {
    const apply = vi.fn<(value: unknown) => void>();
    const segment = createValueSegment(
      fieldRule("weekday", "is_any_of", [1]),
      WEEKDAY,
      apply,
    );

    expect(segment?.label).toBe("Monday");
    expect(segment?.menu?.placeholder).toBe("Search weekdays...");

    segment?.menu?.onValueChange(["weekday|1", "weekday|3"]);

    expect(apply).toHaveBeenCalledWith(["1", "3"]);
  });

  it("gives a number or a text field an input in place of a tree", () => {
    const segment = createValueSegment(
      fieldRule("hour", "between", [22, 23]),
      HOUR,
      vi.fn<() => void>(),
    );

    expect(segment?.label).toBe("22 – 23");
    expect(segment?.menu).toBeUndefined();
    expect(segment?.panel).toBeDefined();
  });

  it("gives the date range day inputs", () => {
    const segment = createValueSegment(
      fieldRule("date", "between", ["2026-03-01", "2026-03-31"]),
      DATE,
      vi.fn<() => void>(),
    );

    expect(segment?.label).toBe("2026-03-01 – 2026-03-31");
    expect(segment?.panel).toBeDefined();
  });

  it("asks for an entry when a number has none", () => {
    expect(
      createValueSegment(
        fieldRule("hour", "eq", null),
        HOUR,
        vi.fn<() => void>(),
      )?.label,
    ).toBe("Enter...");
  });
});
