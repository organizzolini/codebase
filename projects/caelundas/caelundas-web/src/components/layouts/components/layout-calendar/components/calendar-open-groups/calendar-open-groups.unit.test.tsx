import { fireEvent, render, screen, within } from "@testing-library/react";
import { use } from "react";
import { describe, expect, it } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import { SHAPE_CLASS_NAMES } from "../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder.constants";
import { CalendarGroupsContext } from "../../layout-calendar.constants";
import { useGridViews } from "../calendar-month-grid/hooks/use-grid-views/use-grid-views";

import { CalendarOpenGroups } from "./calendar-open-groups";
import { usePlacedGroups } from "./hooks/use-placed-groups/use-placed-groups";

import type { LoadedGroup } from "../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

const DAY = "2026-03-03";
const NOON = "2026-03-03T10:00:00Z";
const EVENTS = [
  createRecord("a", NOON),
  createRecord("b", NOON),
  createRecord("c", NOON),
];

// A root with two subgroups beneath it, the last level holding the events.
function createTree(): LoadedGroup[] {
  const fire = createLoadedGroup("Fire", {
    days: { [DAY]: 2 },
    events: EVENTS.slice(0, 2),
    level: 1,
  });
  const earth = createLoadedGroup("Earth", {
    days: { [DAY]: 1 },
    events: EVENTS.slice(2),
    level: 1,
  });

  return [
    createLoadedGroup("Aspect", {
      children: [fire, earth],
      days: { [DAY]: 3 },
    }),
  ];
}

/**
 * Gives the groups the layout's shared groups.
 */
function GroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return <CalendarGroupsHarness groups={[]}>{children}</CalendarGroupsHarness>;
}

function renderGroups(
  groups: readonly LoadedGroup[],
  open: readonly string[] = [],
): void {
  function Cell(): ReactNode {
    const { expanded } = use(CalendarGroupsContext);
    const { toCellView } = useGridViews();
    const { toPlacedGroups } = usePlacedGroups();

    return (
      <CalendarOpenGroups
        groups={toPlacedGroups(
          groups,
          toCellView(DAY, {
            colorOf: undefined,
            colors: undefined,
            expanded,
            failed: new Set(),
            leftOut: { first: "2026-03-08", last: "2026-03-14" },
            spans: undefined,
            timeZone: "UTC",
          }),
        )}
        place={DAY}
        timeZone="UTC"
      />
    );
  }

  render(
    <CalendarGroupsHarness
      groups={groups}
      open={open}
    >
      <Cell />
    </CalendarGroupsHarness>,
  );
}

describe(CalendarOpenGroups, () => {
  it("applies its class name", () => {
    render(
      <CalendarOpenGroups
        className="calendar-open-groups"
        groups={[]}
        place={DAY}
        timeZone="UTC"
      />,
      { wrapper: GroupsWrapper },
    );

    expect(screen.getByTestId("calendar-open-groups").className).toBe(
      "calendar-open-groups",
    );
  });

  it("draws a group as a closed card, which the open state opens", () => {
    renderGroups(createTree());

    const [header] = screen.getAllByRole("button");

    expect(header?.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("nests the open groups' subgroups, a card per subgroup inside the root's", () => {
    renderGroups(createTree(), ["/0:Aspect"]);

    const card = screen.getAllByTestId("calendar-group-card")[0];

    expect(
      within(card ?? document.body).getAllByTestId("calendar-group-card"),
    ).toHaveLength(2);
    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("measures only the outermost list, so a short header hides no subgroup's name", () => {
    renderGroups(createTree(), ["/0:Aspect"]);

    const isMeasured = screen
      .getAllByTestId("calendar-open-groups-list")
      .map((list) => list.classList.contains("@container"));

    expect(isMeasured).toStrictEqual([true, false]);
  });

  it("lists the events of an open last-level group", () => {
    renderGroups(createTree(), ["/0:Aspect", "/1:Fire", "/1:Earth"]);

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(3);
  });

  it("outlines the cards nested inside a group, and no top-level card", () => {
    renderGroups(createTree(), ["/0:Aspect"]);

    const cards = screen.getAllByTestId("calendar-group-card");

    expect(cards[0]?.dataset["nested"]).toBe("false");
    expect(
      cards.filter((card) => card.dataset["nested"] === "true"),
    ).toHaveLength(2);
  });

  it("counts a group's events on the day, not on the days it runs through", () => {
    renderGroups([
      createLoadedGroup("Aspect", { days: { "2026-03-04": 5, [DAY]: 2 } }),
    ]);

    expect(screen.getByText("2")).toBeDefined();
    expect(screen.queryByText("7")).toBeNull();
  });

  it("draws one event placeholder, where and as wide as the events will be, inside an open group whose events are unread", () => {
    renderGroups(
      [createLoadedGroup("Aspect", { days: { [DAY]: 2 } })],
      ["/0:Aspect"],
    );

    const placeholder = screen.getByTestId("layout-group-placeholder");

    expect(placeholder.classList).toContain("mt-1");
    expect(placeholder.children).toHaveLength(1);
    expect(placeholder.children[0]?.className).toContain(
      SHAPE_CLASS_NAMES.event,
    );
    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("draws one subgroup placeholder, as wide as the card, inside an open group whose subgroups are unread", () => {
    renderGroups(
      [
        {
          ...createLoadedGroup("Aspect", { days: { [DAY]: 2 } }),
          hasChildren: true,
        },
      ],
      ["/0:Aspect"],
    );

    const placeholder = screen.getByTestId("layout-group-placeholder");

    expect(placeholder.children).toHaveLength(1);
    expect(placeholder.children[0]?.className).toContain(
      SHAPE_CLASS_NAMES.group,
    );
  });

  it("draws no placeholder once the open group's events are read", () => {
    renderGroups(
      [
        createLoadedGroup("Aspect", {
          days: { [DAY]: 2 },
          events: EVENTS.slice(0, 2),
        }),
      ],
      ["/0:Aspect"],
    );

    expect(screen.queryByTestId("layout-group-placeholder")).toBeNull();
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(2);
  });

  it("closes an open group from its header", () => {
    renderGroups(createTree(), ["/0:Aspect"]);

    const [header] = screen.getAllByRole("button");

    if (header !== undefined) {
      fireEvent.click(header);
    }

    expect(
      screen.getAllByTestId("calendar-group-card")[0]?.dataset["open"],
    ).toBeUndefined();
  });
});
