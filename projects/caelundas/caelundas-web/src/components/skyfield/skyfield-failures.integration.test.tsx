import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { dateParameter } from "../../../testing/event-filters";
import { renderCalendarRoute } from "../../../testing/render-route";
import { CalendarFrame } from "../calendar-frame/calendar-frame";

vi.mock(import("../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    getRouter: () => {
      const router = original.getRouter();

      router.update({
        ...router.options,
        InnerWrap: ({ children }) => (
          <CalendarFrame className="contents">{children}</CalendarFrame>
        ),
      });

      return router;
    },
  };
});

describe("skyfield load failures", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("draws nothing and reports a skyfield the API cannot draw, leaving the calendar", async () => {
    const report = vi.spyOn(console, "error").mockImplementation(() => {});

    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`, {
      api: { skyfieldError: "The catalog could not be read" },
    });
    await screen.findByRole("grid", { name: "March 2026" });

    await waitFor(() => {
      expect(report).toHaveBeenCalledWith(
        "The skyfield could not be loaded",
        expect.objectContaining({ message: "The catalog could not be read" }),
      );
    });

    expect(screen.getByTestId("skyfield").querySelector("canvas")).toBeNull();
  });
});
