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
  createRecord("c", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z"),
  createRecord("d", "2026-03-02T06:00:00Z", "2026-03-05T00:00:00Z", ["Sign"]),
].map(
  (record): EventCalendarSegment<CalendarEventRecord> =>
    ({ day: DAY, occurrence: { event: { data: record } } }) as never,
);

const SINGLE = [
  createRecord("solo", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z"),
].map(
  (record): EventCalendarSegment<CalendarEventRecord> =>
    ({ day: DAY, occurrence: { event: { data: record } } }) as never,
);

const NESTED = [
  createRecord("n1", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z"),
  createRecord("n2", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z"),
  createRecord("n3", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z"),
  createRecord("n4", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z"),
].map((record, index): EventCalendarSegment<CalendarEventRecord> => {
  const key = index < 2 ? "Fire" : "Earth";

  return {
    day: DAY,
    occurrence: {
      event: {
        data: {
          ...record,
          groups: [
            record.groups[0] ?? [],
            [{ key: `sub-${key}`, label: key, path: key, rank: key }],
          ],
        },
      },
    },
  } as never;
});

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

function renderNested(mode: AllDayMode): void {
  render(
    <CalendarAllDay
      days={[DAY]}
      groupColors={undefined}
      grouping={[{ field: "tag:aspect" }, { field: "tag:sign" }]}
      mode={mode}
      onModeChange={() => {}}
      segments={NESTED}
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

    const chip = screen.getByRole("button", { name: "Aspect, 2 events" });

    fireEvent.click(chip);

    expect(chip.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(2);

    fireEvent.click(chip);

    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("opens every group as a card of its events when expanded, each closing from its header", () => {
    renderAllDay("expanded");

    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(4);

    const [header] = screen.getAllByRole("button", { name: /events$/u });

    expect(header?.getAttribute("aria-expanded")).toBe("true");

    if (header !== undefined) {
      fireEvent.click(header);
    }

    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(2);
  });

  it.each(["contracted", "grouped", "expanded"] as const)(
    "shows a group of one event as that event alone in the %s state",
    (mode) => {
      render(
        <CalendarAllDay
          days={[DAY]}
          groupColors={undefined}
          grouping={[{ field: "tag:*", tags: ["a"] }]}
          mode={mode}
          onModeChange={() => {}}
          segments={SINGLE}
          timeZone="UTC"
        />,
      );

      expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(1);
      expect(screen.queryByTestId("calendar-group-chip")).toBeNull();
      expect(screen.queryByTestId("calendar-group-card")).toBeNull();
    },
  );

  it("is one slim row of counts when contracted", () => {
    renderAllDay("contracted");

    expect(screen.getAllByTestId("calendar-group-count")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("steps to the next state on a click", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("grouped", onModeChange);

    const control = screen.getByRole("button", {
      name: "All day: Name. Click for Card. Right-click to choose.",
    });

    fireEvent.click(control);

    expect(onModeChange).toHaveBeenCalledWith("expanded");
  });

  it("is one button of the state the row is in, saying what a click and a right click do", () => {
    renderAllDay("expanded");

    const control = screen.getByTestId("calendar-all-day-control");

    expect(control.textContent).toBe("All day");
    expect(screen.queryByText("Name")).toBeNull();
    expect(
      screen.getByRole("button", {
        name: "All day: Card. Click for Icon. Right-click to choose.",
      }),
    ).toBeDefined();
  });

  it("lists the three states on a right click, the current one checked, to pick one directly", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("grouped", onModeChange);
    fireEvent.contextMenu(
      screen.getByRole("button", { name: /^All day: Name/u }),
    );

    const items = screen.getAllByRole("menuitemradio");

    expect(items.map((item) => item.textContent)).toStrictEqual([
      "Icon",
      "Name",
      "Card",
    ]);
    expect(items[1]?.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(items[2] as Element);

    expect(onModeChange).toHaveBeenCalledWith("expanded");
  });

  it("opens one level of a chip's group, as the Name state does, its subgroups closed", () => {
    renderNested("contracted");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Aspect, 4 events" })[0] as Element,
    );

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(3);
    expect(screen.queryAllByTestId("calendar-event-chip")).toHaveLength(0);
  });

  it("opens the group of a slim row's chip that is clicked in place, the row staying Icon and the other groups chips", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("contracted", onModeChange);
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));

    expect(onModeChange).not.toHaveBeenCalled();
    expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: "Sign, 2 events" }),
    ).toBeDefined();
    expect(
      screen
        .getAllByRole("button", { name: "Aspect, 2 events" })[0]
        ?.getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("closes an opened group from its header, back to a chip in the row", () => {
    renderAllDay("contracted");
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));

    expect(screen.queryAllByTestId("calendar-event-chip")).toHaveLength(0);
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
      fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));

      expect(onModeChange).not.toHaveBeenCalled();
      expect(screen.getAllByTestId("calendar-event-chip")).toHaveLength(2);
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
