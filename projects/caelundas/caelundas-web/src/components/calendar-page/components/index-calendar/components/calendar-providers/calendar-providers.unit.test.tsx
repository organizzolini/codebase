import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { CalendarProviders } from "./calendar-providers";

describe(CalendarProviders, () => {
  it("applies its class name", async () => {
    serveCalendarApi();
    const { wrapper } = await createSearchWrapper();

    render(<CalendarProviders className="calendar-providers" />, { wrapper });

    expect(screen.getByTestId("calendar-providers").className).toBe(
      "calendar-providers",
    );
  });
});
