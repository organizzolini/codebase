import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagColor } from "./use-tag-color";

import type { CalendarEventTag } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

const tag = (path: string): CalendarEventTag => ({
  depth: 0,
  id: path,
  name: path,
  path,
});

const { getTagColor } = renderHook(() => useTagColor()).result.current;

describe(useTagColor, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagColor());

    expect(result.current).toStrictEqual({
      getTagColor: expect.any(Function) as unknown,
    });
  });

  it("gives every tag beneath a root that root's color", () => {
    expect(getTagColor(tag("Aspect / Simple / Major"))).toBe(
      getTagColor(tag("Aspect")),
    );
  });

  it("gives different roots different colors", () => {
    expect(getTagColor(tag("Body / Mars"))).not.toBe(
      getTagColor(tag("Sign / Leo")),
    );
  });

  it("gives a root it does not know a color of its own", () => {
    expect(getTagColor(tag("Mystery / Thing"))).toMatch(/^#[0-9a-f]{6}$/);
  });
});
