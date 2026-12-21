import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarGroupsHarness } from "../../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { CalendarMonthBand } from "./calendar-month-band";

import type { CalendarMonthBandProperties } from "./calendar-month-band";
import type { ReactNode } from "react";

const GROUPING = [{ field: "tag:*", tags: ["id-Aspect", "id-Sign"] }];
const EVENTS = [
  createRecord("a", "2026-03-10T10:00:00Z"),
  createRecord("b", "2026-03-10T11:00:00Z"),
];

/** The band under the layout's shared groups, which name its events' groups. */
function Band(properties: Readonly<CalendarMonthBandProperties>): ReactNode {
  return (
    <CalendarGroupsHarness
      grouping={GROUPING}
      groups={[]}
    >
      <CalendarMonthBand {...properties} />
    </CalendarGroupsHarness>
  );
}

function createProperties(
  overrides: Partial<CalendarMonthBandProperties> = {},
): CalendarMonthBandProperties {
  return {
    day: "2026-03-01",
    events: EVENTS,
    groupColors: undefined,
    kind: "month",
    label: "March",
    mode: "contracted",
    onModeChange: vi.fn<CalendarMonthBandProperties["onModeChange"]>(),
    timeZone: "UTC",
    ...overrides,
  };
}

/** Gives the band the layout's shared groups. */
function GroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <CalendarGroupsHarness
      grouping={GROUPING}
      groups={[]}
    >
      {children}
    </CalendarGroupsHarness>
  );
}

describe(CalendarMonthBand, () => {
  it("applies its class name", () => {
    render(
      <CalendarMonthBand
        {...createProperties()}
        className="calendar-month-band"
      />,
      { wrapper: GroupsWrapper },
    );

    expect(screen.getByTestId("calendar-month-band").className).toBe(
      "calendar-month-band",
    );
  });

  it("names its bar for its label and kind, and holds the state it is given", () => {
    render(
      <Band
        {...createProperties({
          kind: "week",
          label: "Week 11",
          mode: "grouped",
        })}
      />,
    );

    const bar = screen.getByTestId("calendar-all-week-bar");

    expect(bar.getAttribute("aria-label")).toBe("Week 11");
    expect(bar.dataset["mode"]).toBe("grouped");
  });

  it("draws nothing when no event runs through its span", () => {
    render(<Band {...createProperties({ events: [] })} />);

    expect(screen.queryByTestId("calendar-all-month-bar")).toBeNull();
  });

  it("draws the groups as icons when slim, and as open groups otherwise", () => {
    const { rerender } = render(<Band {...createProperties()} />);

    expect(screen.getByTestId("calendar-all-day-icons")).toBeDefined();
    expect(screen.queryByTestId("calendar-open-groups")).toBeNull();

    rerender(<Band {...createProperties({ mode: "expanded" })} />);

    expect(screen.getByTestId("calendar-open-groups")).toBeDefined();
    expect(screen.queryByTestId("calendar-all-day-icons")).toBeNull();
  });

  it("opens a group in its bar alone, the same group closed in another", () => {
    render(
      <CalendarGroupsHarness
        grouping={GROUPING}
        groups={[]}
      >
        <CalendarMonthBand {...createProperties({ mode: "grouped" })} />
        <CalendarMonthBand
          {...createProperties({ kind: "week", mode: "grouped" })}
        />
      </CalendarGroupsHarness>,
    );

    const [first] = screen.getAllByRole("button", { name: "Aspect, 2 events" });

    fireEvent.click(first as Element);

    expect(
      screen
        .getAllByRole("button", { name: "Aspect, 2 events" })
        .map((pill) => pill.getAttribute("aria-expanded")),
    ).toStrictEqual(["true", "false"]);
  });

  it("closes one group of a bar whose every group is open", () => {
    render(<Band {...createProperties({ mode: "expanded" })} />);

    const pill = screen.getByRole("button", { name: "Aspect, 2 events" });

    expect(pill.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(pill);

    expect(
      screen
        .getByRole("button", { name: "Aspect, 2 events" })
        .getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("draws an event that carries two roots in the group of each", () => {
    render(
      <Band
        {...createProperties({
          events: [
            createRecord("a", "2026-03-10T10:00:00Z", undefined, [
              "Aspect",
              "Sign",
            ]),
          ],
        })}
      />,
    );

    expect(
      screen
        .getAllByTestId("calendar-group-pill")
        .map((pill) => pill.ariaLabel),
    ).toStrictEqual(["Aspect, 1 events", "Sign, 1 events"]);
  });

  it("asks for the next state when its button is clicked", () => {
    const onModeChange = vi.fn<CalendarMonthBandProperties["onModeChange"]>();

    render(<Band {...createProperties({ onModeChange })} />);
    fireEvent.click(
      within(screen.getByTestId("calendar-all-day-control")).getByRole(
        "button",
      ),
    );

    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("grouped");
  });
});
