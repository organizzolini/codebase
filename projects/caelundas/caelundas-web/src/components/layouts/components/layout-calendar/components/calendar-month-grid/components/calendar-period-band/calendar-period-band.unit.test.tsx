import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../testing/calendar/calendar-groups";

import { CalendarPeriodBand } from "./calendar-period-band";

import type {
  LevelsGrouping,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";
import type { CalendarPeriodBandProperties } from "./calendar-period-band";
import type { ReactNode } from "react";

const GROUPING = { filters: ["id/id-Aspect", "id/id-Sign"], levels: ["id"] };
const MONTH = { first: "2026-03-01", last: "2026-03-31" };
const GROUPS = [createLoadedGroup("Aspect", { events: [], spanCounts: [2] })];

/** The band under the layout's shared groups, which count its span. */
function Band(
  properties: Readonly<
    CalendarPeriodBandProperties & {
      grouping?: LevelsGrouping;
      groups?: null | readonly LoadedGroup[];
    }
  >,
): ReactNode {
  const { grouping = GROUPING, groups = GROUPS, ...band } = properties;

  return (
    <CalendarGroupsHarness
      grouping={grouping}
      groups={groups}
      spans={[MONTH]}
    >
      <CalendarPeriodBand {...band} />
    </CalendarGroupsHarness>
  );
}

/** How many placeholder pills the bar holds. */
function countPlaceholders(): number | undefined {
  return screen.queryByTestId("layout-group-placeholder")?.children.length;
}

function createProperties(
  overrides: Partial<CalendarPeriodBandProperties> = {},
): CalendarPeriodBandProperties {
  return {
    groupColors: undefined,
    kind: "month",
    label: "March",
    mode: "contracted",
    onModeChange: vi.fn<CalendarPeriodBandProperties["onModeChange"]>(),
    span: MONTH,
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
      groups={GROUPS}
      spans={[MONTH]}
    >
      {children}
    </CalendarGroupsHarness>
  );
}

describe(CalendarPeriodBand, () => {
  it("applies its class name", () => {
    render(
      <CalendarPeriodBand
        {...createProperties()}
        className="calendar-period-band"
      />,
      { wrapper: GroupsWrapper },
    );

    expect(screen.getByTestId("calendar-period-band").className).toBe(
      "calendar-period-band",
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

  it("draws nothing when nothing runs through its span", () => {
    render(
      <Band
        {...createProperties()}
        groups={[createLoadedGroup("Aspect", { spanCounts: [0] })]}
      />,
    );

    expect(screen.queryByTestId("calendar-all-month-bar")).toBeNull();
  });

  it("holds three placeholder pills while the groups are unread", () => {
    render(
      <Band
        {...createProperties()}
        groups={null}
      />,
    );

    expect(screen.getByTestId("calendar-all-month-bar")).toBeDefined();
    expect(countPlaceholders()).toBe(3);
  });

  it("holds placeholder pills while the groups read count other spans", () => {
    render(
      <Band
        {...createProperties({
          span: { first: "2026-04-01", last: "2026-04-30" },
        })}
      />,
    );

    expect(countPlaceholders()).toBe(3);
  });

  it("draws nothing without a grouping, which reads no groups", () => {
    render(
      <Band
        {...createProperties()}
        grouping={{ levels: [] }}
        groups={null}
      />,
    );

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
        groups={GROUPS}
        spans={[MONTH]}
      >
        <CalendarPeriodBand {...createProperties({ mode: "grouped" })} />
        <CalendarPeriodBand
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

  it("asks for the next state when its button is clicked", () => {
    const onModeChange = vi.fn<CalendarPeriodBandProperties["onModeChange"]>();

    render(<Band {...createProperties({ onModeChange })} />);
    fireEvent.click(
      within(screen.getByTestId("calendar-all-day-control")).getByRole(
        "button",
      ),
    );

    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("grouped");
  });
});
