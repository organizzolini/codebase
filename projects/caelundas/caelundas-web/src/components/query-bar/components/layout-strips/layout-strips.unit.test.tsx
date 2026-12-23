import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { LayoutStrips } from "./layout-strips";

describe(LayoutStrips, () => {
  it("applies its class name", async () => {
    serveCalendarApi();
    const { wrapper } = await createSearchWrapper();

    render(
      <LayoutStrips
        className="layout-strips"
        display={<div data-testid="display-strip" />}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("layout-strips").className).toBe("layout-strips");
    expect(screen.getByTestId("layout-strip")).toBeDefined();
    expect(screen.getByTestId("display-strip")).toBeDefined();
    expect(screen.getByTestId("view-strip")).toBeDefined();
  });
});
