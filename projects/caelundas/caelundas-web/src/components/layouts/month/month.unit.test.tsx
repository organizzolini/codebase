import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRecord } from "../../../../testing/calendar/calendar-records";

import { Month } from "./month";

import type { DayOpener } from "./month.types";

const GROUPING = [{ field: "tag:*", tags: ["a"] }];
const MARCH = new Date("2026-03-10T12:00:00Z");

function renderMonth(
  events = [createRecord("a", "2026-03-10T10:00:00Z")],
  onOpenDay?: DayOpener,
): void {
  render(
    <Month
      anchor={MARCH}
      events={events}
      groupColors={undefined}
      grouping={GROUPING}
      onOpenDay={onOpenDay}
      timeZone="UTC"
    />,
  );
}

describe(Month, () => {
  it("applies its class name", () => {
    render(
      <Month
        anchor={MARCH}
        className="month"
        events={[]}
        groupColors={undefined}
        grouping={GROUPING}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("month").className).toBe("month");
  });

  it("draws the weekday header and a cell for every day of the weeks", () => {
    renderMonth();

    expect(screen.getAllByRole("columnheader")).toHaveLength(7);
    expect(screen.getAllByTestId("calendar-month-cell")).toHaveLength(35);
    expect(screen.getByRole("grid", { name: "March 2026" })).toBeDefined();
  });

  it("lists the events that run through the whole month once, in a band, and in no day", () => {
    renderMonth([
      createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
    ]);

    const band = screen.getByTestId("calendar-all-month-bar");

    expect(within(band).getByText("All month")).toBeDefined();
    expect(within(band).getByTestId("chip-count").textContent).toBe("1");
    expect(
      screen
        .getAllByTestId("calendar-month-cell")
        .every(
          (cell) =>
            cell.querySelector("[data-testid=calendar-group-chip]") === null,
        ),
    ).toBe(true);
  });

  it("opens a band group to its events", () => {
    renderMonth([
      createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("has no band when no event runs through the whole month", () => {
    renderMonth();

    expect(screen.queryByTestId("calendar-all-month-bar")).toBeNull();
  });

  it("lists an event running through a whole week in that week's bar, and in no day of it", () => {
    renderMonth([
      createRecord("week", "2026-03-08T00:00:00Z", "2026-03-15T00:00:00Z"),
    ]);

    const bars = screen.getAllByTestId("calendar-all-week-bar");

    expect(bars).toHaveLength(1);
    expect(
      within(bars.at(0) ?? document.body).getByText("All week"),
    ).toBeDefined();
    expect(screen.queryByTestId("calendar-all-month-bar")).toBeNull();
    expect(
      screen
        .getAllByTestId("calendar-month-cell")
        .every(
          (cell) =>
            cell.querySelector("[data-testid=calendar-group-chip]") === null,
        ),
    ).toBe(true);
  });

  it("puts the weekday header first, then the All month bar, and a week's bar above its days", () => {
    renderMonth([
      createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
      createRecord("week", "2026-03-08T00:00:00Z", "2026-03-15T00:00:00Z"),
    ]);

    const month = screen.getByTestId("calendar-all-month-bar");
    const header = screen.getAllByRole("columnheader").at(0) ?? document.body;
    const week = screen.getByTestId("calendar-all-week-bar");
    const cell =
      screen.getAllByTestId("calendar-month-cell").at(7) ?? document.body;

    expect(
      header.compareDocumentPosition(month) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeGreaterThan(0);
    expect(
      week.compareDocumentPosition(cell) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeGreaterThan(0);
  });

  it("marks the weekday column of today, and none when today is not in the weeks", () => {
    vi.useFakeTimers({
      now: new Date("2026-03-10T12:00:00Z"),
      toFake: ["Date"],
    });
    renderMonth();

    const marked = screen
      .getAllByTestId("calendar-month-weekday")
      .filter((header) => header.dataset["today"] === "true");

    expect(marked.map((header) => header.textContent)).toStrictEqual(["Tue"]);

    cleanup();
    vi.setSystemTime(new Date("2026-06-10T12:00:00Z"));
    renderMonth();

    expect(
      screen
        .getAllByTestId("calendar-month-weekday")
        .some((header) => header.dataset["today"] !== undefined),
    ).toBe(false);

    vi.useRealTimers();
  });

  it("keeps a week's height to its bar and days so an open bar pushes the weeks down", () => {
    renderMonth();

    for (const week of document.querySelectorAll(
      "[data-slot=event-calendar-month-week]",
    )) {
      expect(week.className).toContain("shrink-0");
      expect(week.className).not.toContain("basis-0");
    }
  });

  it("gives every bar the one state, and any bar's button sets it for all", () => {
    const onModeChange = vi.fn<(mode: string) => void>();

    render(
      <Month
        anchor={MARCH}
        events={[
          createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
          createRecord("week", "2026-03-08T00:00:00Z", "2026-03-15T00:00:00Z"),
        ]}
        groupColors={undefined}
        grouping={GROUPING}
        mode="contracted"
        onModeChange={onModeChange}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("calendar-all-month-bar").dataset["mode"]).toBe(
      "contracted",
    );
    expect(screen.getByTestId("calendar-all-week-bar").dataset["mode"]).toBe(
      "contracted",
    );

    fireEvent.click(
      within(screen.getByTestId("calendar-all-week-bar")).getByRole("button", {
        name: /^All week/,
      }),
    );

    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("grouped");
  });

  it("opens the week of the first day from a weekday name", () => {
    const onOpenDay = vi.fn<DayOpener>();

    renderMonth(undefined, onOpenDay);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Open the first week of March, Wednesday",
      }),
    );

    expect(onOpenDay).toHaveBeenCalledWith("week", "2026-03-01");
  });

  it("opens a day's week", () => {
    const onOpenDay = vi.fn<DayOpener>();

    renderMonth(undefined, onOpenDay);

    fireEvent.click(
      screen.getByRole("button", { name: "Open the week of 2026-03-12" }),
    );

    expect(onOpenDay).toHaveBeenCalledWith("week", "2026-03-12");
  });
});
