import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { monthParameter, sortingParameter } from "../../../event-filters";
import { renderCalendarRoute } from "../../../render-route";
import { serveCalendarApi } from "../calendar-api";

describe("a link that cannot be read", () => {
  it.each([
    ["an unknown key", "shade=blue"],
    ["the old date key", "layout.date=2026-03-01"],
    ["the old magnitude key", "skyMagnitude=4"],
    ["the old sky key", "sky=off"],
    ["the old page size key", "limit=100"],
    ["a layout there is none of", "layout=grid"],
    ["a layout in capitals", "layout=Table"],
    ["a page size not offered", "size=30"],
    ["a page of nothing", "page=0"],
    ["folded strips as one text", "fold=select,group"],
    ["a skyfield magnitude that is text", "skyfield.maxMag=dim"],
    ["a skyfield focus that names nothing", "skyfield.focus=mars"],
    [
      "a date group the month cannot draw",
      `grouping=${encodeURIComponent('{"levels":["end-month"]}')}`,
    ],
  ])("shows the error screen for %s and fetches nothing", async (_, query) => {
    const api = serveCalendarApi();

    await renderCalendarRoute(`/?${query}`, { api });

    await expect(
      screen.findByText("This link could not be read"),
    ).resolves.toBeDefined();
    expect(
      screen.getByRole("link", { name: "Open the calendar" }),
    ).toBeDefined();
    expect(screen.queryByTestId("query-bar")).toBeNull();
    // The catalog's reads are counted, every other's listed.
    expect(
      Object.values(api.requests).map((read) =>
        typeof read === "number" ? read : read.length,
      ),
    ).toStrictEqual(Object.values(api.requests).map(() => 0));
  });

  it("shows the error screen for a sort by a metric on the table, without a retry", async () => {
    await renderCalendarRoute(
      `/?layout=table&${sortingParameter([{ field: "unique-names", order: "ASCENDING" }])}`,
    );

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain("This link could not be read");
    expect(alert.textContent).toContain(
      "sorting: This layout cannot sort by a metric.",
    );
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  });

  it("opens the table sorted by a hyphenated attribute", async () => {
    await renderCalendarRoute(
      `/?layout=table&${monthParameter("2026-03-04")}&${sortingParameter([{ field: "event-subtype", order: "ASCENDING" }])}`,
    );

    await expect(
      screen.findByTestId("layout-database-table"),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("names where the link is wrong and why", async () => {
    await renderCalendarRoute("/?shade=blue");

    await expect(screen.findByRole("alert")).resolves.toHaveProperty(
      "textContent",
      expect.stringContaining('Unrecognized key: "shade"'),
    );
  });

  it("gives the plain reason, naming the parameter", async () => {
    await renderCalendarRoute("/?layout=grid");

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain("layout: Invalid option");
    expect(alert.textContent).not.toContain("✖");
  });

  it("opens the calendar's first view from the error screen", async () => {
    await renderCalendarRoute("/?shade=blue");

    await expect(
      screen.findByRole("link", { name: "Open the calendar" }),
    ).resolves.toHaveProperty("pathname", "/");
  });
});
