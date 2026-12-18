import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { createSearchWrapper } from "../../../testing/render-with-search";

import { CalendarFrame } from "./calendar-frame";

describe(CalendarFrame, () => {
  it("applies its class name", async () => {
    serveCalendarApi();
    const { wrapper } = await createSearchWrapper();

    render(<CalendarFrame className="calendar-frame" />, { wrapper });

    expect(screen.getByTestId("calendar-frame").className).toBe(
      "calendar-frame",
    );
    expect(screen.getByTestId("skyfield-backdrop-mount")).toBeDefined();
  });
});
