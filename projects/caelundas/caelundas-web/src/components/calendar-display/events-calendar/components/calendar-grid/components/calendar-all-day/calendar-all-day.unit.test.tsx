import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRecord } from "../../../../../../../../testing/calendar/calendar-records";

import { CalendarAllDay } from "./calendar-all-day";

import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
import type { AllDayMode } from "./calendar-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";

const DAY = new Date("2026-03-03T00:00:00Z");
const SEGMENTS = [
  createRecord("a", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z"),
  createRecord("b", "2026-03-02T06:00:00Z", "2026-03-05T00:00:00Z", ["Sign"]),
].map(
  (record): EventCalendarSegment<CalendarEventRecord> =>
    ({ day: DAY, occurrence: { event: { data: record } } }) as never,
);

function renderAllDay(
  mode: AllDayMode,
  onModeChange = vi.fn<(mode: AllDayMode) => void>(),
): void {
  render(
    <CalendarAllDay
      days={[DAY]}
      groupColors={undefined}
      grouping={[{ field: "tag:*", tags: ["a"] }]}
      mode={mode}
      onModeChange={onModeChange}
      segments={SEGMENTS}
      timeZone="UTC"
    />,
  );
}

describe(CalendarAllDay, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllDay
        className="calendar-all-day"
        days={[]}
        groupColors={undefined}
        grouping={[]}
        mode="grouped"
        onModeChange={() => {}}
        segments={[]}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("calendar-all-day").className).toContain(
      "calendar-all-day",
    );
  });

  it("groups the day's events, each group closed", () => {
    renderAllDay("grouped");

    expect(screen.getAllByTestId("calendar-group-chip")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("opens a group in place and closes it again", () => {
    renderAllDay("grouped");

    const chip = screen.getByRole("button", { name: "Aspect, 1 events" });

    fireEvent.click(chip);

    expect(chip.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(1);

    fireEvent.click(chip);

    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("opens every group as a card of its events when expanded, each closing from its header", () => {
    renderAllDay("expanded");

    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(2);

    const [header] = screen.getAllByRole("button", { name: /events$/u });

    expect(header?.getAttribute("aria-expanded")).toBe("true");

    if (header !== undefined) {
      fireEvent.click(header);
    }

    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(1);
  });

  it("is one slim row of counts when contracted", () => {
    renderAllDay("contracted");

    expect(screen.getAllByTestId("calendar-group-count")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("offers the next state from a button that says whether it is open", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("grouped", onModeChange);

    const control = screen.getByRole("button", {
      name: "All day: Name. Click for Card.",
    });

    expect(control.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(control);

    expect(onModeChange).toHaveBeenCalledWith("expanded");
  });

  it("names what the next click does, in its word and its label", () => {
    const words: [AllDayMode, string][] = [
      ["contracted", "Name"],
      ["grouped", "Card"],
      ["expanded", "Icon"],
    ];

    for (const [mode, word] of words) {
      const { unmount } = render(
        <CalendarAllDay
          days={[DAY]}
          groupColors={undefined}
          grouping={[{ field: "tag:*", tags: ["a"] }]}
          mode={mode}
          onModeChange={() => {}}
          segments={SEGMENTS}
          timeZone="UTC"
        />,
      );

      expect(screen.getByTestId("calendar-all-day-control").textContent).toBe(
        word,
      );

      unmount();
    }
  });

  it("opens the group of a slim row's chip that is clicked in place, the row staying Icon and the other groups chips", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("contracted", onModeChange);
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(onModeChange).not.toHaveBeenCalled();
    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Sign, 1 events" }),
    ).toBeDefined();
    expect(
      screen
        .getAllByRole("button", { name: "Aspect, 1 events" })[0]
        ?.getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("closes an opened group from its header, back to a chip in the row", () => {
    renderAllDay("contracted");
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(screen.queryAllByTestId("calendar-event-chip")).toHaveLength(0);
  });

  it("says a contracted row is not open", () => {
    renderAllDay("contracted");

    expect(
      screen
        .getByRole("button", {
          name: "All day: Icon. Click for Name.",
        })
        .getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("ends a slim row too narrow for its chips with a +N button listing the rest, each opening its group in place", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    const offset = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockReturnValue(40);
    const client = vi
      .spyOn(HTMLElement.prototype, "clientWidth", "get")
      .mockReturnValue(70);

    try {
      renderAllDay("contracted", onModeChange);

      const more = screen.getByTestId("calendar-all-day-more");

      expect(more.textContent).toBe("+2");

      fireEvent.click(more);
      fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

      expect(onModeChange).not.toHaveBeenCalled();
      expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(1);
    } finally {
      offset.mockRestore();
      client.mockRestore();
    }
  });

  it("offers no +N button when every chip fits", () => {
    renderAllDay("contracted");

    expect(screen.queryByTestId("calendar-all-day-more")).toBeNull();
  });
});
