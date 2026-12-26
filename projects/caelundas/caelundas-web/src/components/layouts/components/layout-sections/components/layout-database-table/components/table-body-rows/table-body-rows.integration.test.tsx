import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { dateParameter } from "../../../../../../../../../testing/event-filters";
import { renderCalendarRoute } from "../../../../../../../../../testing/render-route";

// Tested through the `/` route, as the page uses it; each test needs seconds on a loaded runner.
vi.setConfig({ testTimeout: 30_000 });

/**
 * The link of a table grouped by year, then month, over March 2026, with the groups it holds open.
 */
function levelsLink(open: readonly string[] = []): string {
  const group = encodeURIComponent(
    JSON.stringify({ levels: ["year", "month"] }),
  );
  const opened =
    open.length === 0
      ? ""
      : `&open=${encodeURIComponent(JSON.stringify(open))}`;

  return `/?layout=table&${dateParameter("2026-03-01", "2026-03-30")}&grouping=${group}${opened}`;
}

describe("placeholders while a group loads", () => {
  it("shows one placeholder row while a group's subgroups load, then the subgroups and no placeholder", async () => {
    const api = serveCalendarApi();

    await renderCalendarRoute(levelsLink(), { api });

    const table = await screen.findByTestId("layout-database-table");
    const header = await within(table).findByRole("button", {
      name: /2026/u,
    });
    const held = api.hold("groupPages");

    fireEvent.click(header);
    await held.requested;

    const loading = await within(table).findByRole("status", {
      name: "Loading",
    });

    expect(loading.querySelectorAll("[data-slot=skeleton]")).toHaveLength(1);

    held.release();

    await within(table).findByRole("button", { name: /March/u });

    expect(within(table).queryByRole("status", { name: "Loading" })).toBeNull();
  });

  it("shows no placeholder for a group whose subgroups failed, with the error, and Retry brings them back", async () => {
    const api = serveCalendarApi();

    await renderCalendarRoute(levelsLink(), { api });

    const table = await screen.findByTestId("layout-database-table");
    const header = await within(table).findByRole("button", {
      name: /2026/u,
    });

    api.fail("blip");
    fireEvent.click(header);

    await screen.findByText(/Some of the table could not be loaded: .*blip/u);

    expect(within(table).queryByRole("status", { name: "Loading" })).toBeNull();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await within(table).findByRole("button", { name: /March/u });
  });
});
