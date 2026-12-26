import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventGroupLabels } from "./use-event-group-labels";

const { formatDerivedKey } = renderHook(() => useEventGroupLabels()).result
  .current;

describe(useEventGroupLabels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventGroupLabels());

    expect(result.current).toStrictEqual({
      formatDerivedKey: expect.anything(),
    });
  });

  describe(formatDerivedKey, () => {
    it("writes an hour on a twelve-hour clock", () => {
      expect(formatDerivedKey("hour", "0")).toBe("12 AM");
      expect(formatDerivedKey("hour", "15")).toBe("3 PM");
    });

    it("writes a month with its year and the end's as the start's", () => {
      expect(formatDerivedKey("month", "2026-01")).toBe("January 2026");
      expect(formatDerivedKey("end_month", "2026-01")).toBe("January 2026");
    });

    it("leaves a key of a field with no format as it is", () => {
      expect(formatDerivedKey("attribute-body", "Mars")).toBe("Mars");
    });

    it("returns its result", () => {
      const { result } = renderHook(() => useEventGroupLabels());

      expect(result.current).toStrictEqual({
        formatDerivedKey: expect.any(Function),
      });
    });
  });
});
