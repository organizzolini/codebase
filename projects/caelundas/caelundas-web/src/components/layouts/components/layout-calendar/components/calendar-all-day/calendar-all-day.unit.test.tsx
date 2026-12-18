import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { CalendarGroupsHarness } from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { CalendarAllDay } from "./calendar-all-day";

import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { AllDayMode } from "./calendar-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";
import type { ReactNode } from "react";

const DAY = new Date("2026-03-03T00:00:00Z");
const SEGMENTS = [
  createRecord("a", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z"),
  createRecord("b", "2026-03-02T06:00:00Z", "2026-03-05T00:00:00Z", ["Sign"]),
].map(
  (record): EventCalendarSegment<CalendarEventRecord> =>
    ({ day: DAY, occurrence: { event: { data: record } } }) as never,
);

const NESTED = [
  createRecord("n1", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z", [
    "Aspect",
  ]),
  createRecord("n2", "2026-03-02T00:00:00Z", "2026-03-05T00:00:00Z", [
    "Aspect",
  ]),
].map((record, index): EventCalendarSegment<CalendarEventRecord> => {
  const key = index === 0 ? "Fire" : "Earth";

  return {
    day: DAY,
    occurrence: {
      event: {
        data: {
          ...record,
          tags: [
            ...record.tags,
            { depth: 1, id: `sub-${key}`, name: key, path: key },
          ],
        },
      },
    },
  } as never;
});

const FLAT = [{ field: "tag:*", tags: ["id-Aspect", "id-Sign"] }];

/**
 * Gives the row the layout's shared groups.
 */
function CalendarGroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <CalendarGroupsHarness
      grouping={[]}
      groups={[]}
    >
      {children}
    </CalendarGroupsHarness>
  );
}

function opened(name: string): (null | string)[] {
  return screen
    .getAllByRole("button", { name })
    .map((button) => button.getAttribute("aria-expanded"));
}

function renderAllDay(
  mode: AllDayMode,
  onModeChange = vi.fn<(mode: AllDayMode) => void>(),
): void {
  render(ui({ mode, onModeChange, segments: SEGMENTS }));
}

function renderNested(mode: AllDayMode): void {
  render(
    ui({
      grouping: [
        { field: "tag:*", tags: ["id-Aspect", "id-Sign"] },
        { field: "tag:sign", tags: ["sub-Fire", "sub-Earth"] },
      ],
      mode,
      segments: NESTED,
    }),
  );
}

/** The row keeping the state its button sets, as the link does. */
function Stepped(): ReactNode {
  const [mode, setMode] = useState<AllDayMode>("grouped");

  return ui({ mode, onModeChange: setMode, segments: SEGMENTS });
}

/** The all-day row under the layout's shared groups, which it opens through. */
function ui(
  properties: Readonly<{
    days?: readonly Date[];
    grouping?: readonly EventGroupLevelInput[];
    mode: AllDayMode;
    onModeChange?: (mode: AllDayMode) => void;
    segments: readonly EventCalendarSegment<CalendarEventRecord>[];
  }>,
): ReactNode {
  const { grouping = FLAT } = properties;

  return (
    <CalendarGroupsHarness
      grouping={grouping}
      groups={[]}
    >
      <CalendarAllDay
        days={properties.days ?? [DAY]}
        groupColors={undefined}
        mode={properties.mode}
        onModeChange={properties.onModeChange ?? (() => {})}
        segments={properties.segments}
        timeZone="UTC"
      />
    </CalendarGroupsHarness>
  );
}

describe(CalendarAllDay, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllDay
        className="calendar-all-day"
        days={[]}
        groupColors={undefined}
        mode="grouped"
        onModeChange={vi.fn<(mode: AllDayMode) => void>()}
        segments={[]}
        timeZone="UTC"
      />,
      { wrapper: CalendarGroupsWrapper },
    );

    expect(screen.getByTestId("calendar-all-day").className).toBe(
      "calendar-all-day",
    );
  });

  it("keeps every column's width equal, the last one's border transparent", () => {
    render(
      ui({
        days: [DAY, new Date("2026-03-04T00:00:00Z")],
        grouping: [],
        mode: "grouped",
        segments: [],
      }),
    );

    const cells = document.querySelectorAll(
      '[data-slot="event-calendar-all-day-cell"]',
    );

    expect(cells[1]?.className).toContain("last:border-e-transparent");
    expect(cells[1]?.className).not.toContain("border-e-0");
  });

  it("groups the day's events, each group closed", () => {
    renderAllDay("grouped");

    expect(screen.getAllByTestId("calendar-group-pill")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("draws an event that carries two roots in the group of each", () => {
    const both = createRecord(
      "both",
      "2026-03-02T00:00:00Z",
      "2026-03-05T00:00:00Z",
      ["Aspect", "Sign"],
    );

    render(
      ui({
        mode: "grouped",
        segments: [
          { day: DAY, occurrence: { event: { data: both } } },
        ] as never,
      }),
    );

    expect(
      screen
        .getAllByTestId("calendar-group-pill")
        .map((pill) => pill.ariaLabel),
    ).toStrictEqual(["Aspect, 1 events", "Sign, 1 events"]);
  });

  it("opens a group in place and closes it again", () => {
    renderAllDay("grouped");

    const pill = screen.getByRole("button", { name: "Aspect, 1 events" });

    fireEvent.click(pill);

    expect(pill.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);

    fireEvent.click(pill);

    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("opens every group as a card of its events when expanded, each closing from its header", () => {
    renderAllDay("expanded");

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(2);

    const [header] = screen.getAllByRole("button", { name: /events$/u });

    expect(header?.getAttribute("aria-expanded")).toBe("true");

    if (header !== undefined) {
      fireEvent.click(header);
    }

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
  });

  it("is one slim row of counts when contracted", () => {
    renderAllDay("contracted");

    expect(screen.getAllByTestId("pill-count")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("steps to the next state on a click", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("grouped", onModeChange);

    const control = screen.getByRole("button", {
      name: "Mar 3: Name. Click for Card. Right-click to choose.",
    });

    fireEvent.click(control);

    expect(onModeChange).toHaveBeenCalledWith("expanded");
  });

  it("is one button of the state the row is in, saying what a click and a right click do", () => {
    renderAllDay("expanded");

    const control = screen.getByTestId("calendar-all-day-control");

    expect(control.textContent).toBe("Mar 3");
    expect(screen.queryByText("Name")).toBeNull();
    expect(
      screen.getByRole("button", {
        name: "Mar 3: Card. Click for Icon. Right-click to choose.",
      }),
    ).toBeDefined();
  });

  it("lists the three states on a right click, the current one checked, to pick one directly", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("grouped", onModeChange);
    fireEvent.contextMenu(
      screen.getByRole("button", { name: /^Mar 3: Name/u }),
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

  it("opens one level of a pill's group, as the Name state does, its subgroups closed", () => {
    renderNested("contracted");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Aspect, 2 events" })[0] as Element,
    );

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(3);
    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("opens the group of a slim row's pill that is clicked in place, the row staying Icon and the other groups pills", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("contracted", onModeChange);
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(onModeChange).not.toHaveBeenCalled();
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Sign, 1 events" }),
    ).toBeDefined();
    expect(
      screen
        .getAllByRole("button", { name: "Aspect, 1 events" })[0]
        ?.getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("closes an opened group from its header, back to a pill in the row", () => {
    renderAllDay("contracted");
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("ends a slim row too narrow for its pills with a +N button listing the rest, each opening its group in place", () => {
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
      expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
    } finally {
      offset.mockRestore();
      client.mockRestore();
    }
  });

  it("offers no +N button when every pill fits", () => {
    renderAllDay("contracted");

    expect(screen.queryByTestId("calendar-all-day-more")).toBeNull();
  });

  it("opens every group on Card, and closes them all on the next state, one opened by hand too", () => {
    render(<Stepped />);

    fireEvent.click(screen.getByRole("button", { name: "Sign, 1 events" }));
    fireEvent.click(screen.getByRole("button", { name: /^Mar 3: Name/u }));

    expect(opened("Aspect, 1 events")).toStrictEqual(["true"]);
    expect(opened("Sign, 1 events")).toStrictEqual(["true"]);

    fireEvent.click(screen.getByRole("button", { name: /^Mar 3: Card/u }));

    expect(opened("Aspect, 1 events")).toStrictEqual([null]);
    expect(opened("Sign, 1 events")).toStrictEqual([null]);
  });

  it("opens a group on one day alone, the same group closed on the next", () => {
    const next = new Date("2026-03-04T00:00:00Z");

    render(
      ui({
        days: [DAY, next],
        mode: "grouped",
        segments: [
          ...SEGMENTS,
          ...SEGMENTS.map((segment) => ({ ...segment, day: next })),
        ],
      }),
    );
    fireEvent.click(
      screen.getAllByRole("button", { name: "Aspect, 1 events" })[0] as Element,
    );

    expect(opened("Aspect, 1 events")).toStrictEqual(["true", "false"]);
  });
});
