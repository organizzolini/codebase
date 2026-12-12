import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { findToolbar } from "../../../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../../../testing/render-route";

// Each test renders the whole route, which a loaded continuous integration
// runner needs seconds for.
vi.setConfig({ testTimeout: 30_000 });

describe("filter menu on the table layout", () => {
  afterEach(() => {
    cleanup();
  });

  it("offers fields with the default columns, so a rule can be added", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01&layout=table");
    fireEvent.click(
      within(await findToolbar()).getByRole("button", { name: "Filter" }),
    );

    const list = await screen.findByLabelText("Filter menu");

    await waitFor(() => {
      expect(
        within(list).getAllByTestId("query-option").length,
      ).toBeGreaterThan(0);
    });

    expect(within(list).queryByText("No results")).toBeNull();
  });
});
