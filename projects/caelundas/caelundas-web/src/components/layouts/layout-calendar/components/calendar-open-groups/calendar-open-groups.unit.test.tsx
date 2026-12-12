import {
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../testing/calendar/calendar-records";
import { useEventGroups } from "../../../../../hooks/query-data/use-event-groups/use-event-groups";

import { CalendarOpenGroups } from "./calendar-open-groups";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

const { buildCalendarGroups } = renderHook(() => useEventGroups()).result
  .current;

const DAY = "2026-03-03T10:00:00Z";
// A grouping the link names: two levels, the second by sign.
const PICKED = [{ field: "tag:aspect" }, { field: "tag:sign" }];
// The default grouping: the roots, then the tags a depth beneath them.
const DEFAULT = [
  { field: "tag:*", tags: ["Aspect"] },
  { depth: 1, field: "tag:*", tags: ["Fire", "Earth"] },
];
const SORT = { aggregates: [], fields: [], isSorted: false, roots: undefined };

function nest(id: string, sub?: string): CalendarEventRecord {
  const record = createRecord(id, DAY, DAY, ["Aspect"]);

  return {
    ...record,
    groups: [
      ...record.groups,
      sub === undefined
        ? []
        : [{ key: `sub-${sub}`, label: sub, path: sub, rank: sub }],
    ],
  };
}

const EVENTS = [nest("a", "Fire"), nest("b", "Fire"), nest("c", "Earth")];

// An event under the Aspect root with a tag beneath it, as the default grouping reads it.
function deep(id: string, sub?: string): CalendarEventRecord {
  const record = createRecord(id, DAY, DAY, ["Aspect"]);

  return {
    ...record,
    groups: [
      ...record.groups,
      sub === undefined
        ? []
        : [
            {
              key: `sub-${sub}`,
              label: sub,
              path: `Aspect / ${sub}`,
              rank: `Aspect / ${sub}`,
            },
          ],
    ],
  };
}

function renderGroups(
  events: readonly CalendarEventRecord[],
  grouping: readonly EventGroupLevelInput[],
  allOpen: boolean,
): void {
  render(
    <CalendarOpenGroups
      allOpen={allOpen}
      day="2026-03-03"
      groups={buildCalendarGroups(events, grouping, SORT)}
      timeZone="UTC"
    />,
  );
}

describe(CalendarOpenGroups, () => {
  it("opens a group as a card, its subgroups nested inside, each opening in turn", () => {
    renderGroups(EVENTS, PICKED, false);

    const [header] = screen.getAllByRole("button");

    expect(header?.getAttribute("aria-expanded")).toBe("false");

    if (header !== undefined) {
      fireEvent.click(header);
    }

    const card = screen.getAllByTestId("calendar-group-card")[0];

    expect(
      within(card ?? document.body).getAllByTestId("calendar-group-card"),
    ).toHaveLength(2);
    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("starts every group open when asked, each still closing from its header", () => {
    renderGroups(EVENTS, PICKED, true);

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(3);

    const [header] = screen.getAllByRole("button");

    if (header !== undefined) {
      fireEvent.click(header);
    }

    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("outlines the cards nested inside a group, and no top-level card", () => {
    renderGroups(EVENTS, PICKED, true);

    const cards = screen.getAllByTestId("calendar-group-card");

    expect(cards[0]?.dataset["nested"]).toBe("false");
    expect(
      cards.filter((card) => card.dataset["nested"] === "true"),
    ).toHaveLength(2);
  });

  it("nests the levels of the default grouping, a card per tag beneath each root", () => {
    renderGroups([deep("a", "Fire"), deep("b", "Earth")], DEFAULT, true);

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(3);
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(2);
    expect(screen.queryByText("Other")).toBeNull();
  });

  it("keeps a root whole when none of its events has a tag beneath it", () => {
    renderGroups([deep("a"), deep("b")], DEFAULT, true);

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(1);
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(2);
  });

  it("draws the group of events with no key at a level, as every layout does", () => {
    renderGroups([nest("a"), nest("b")], PICKED, true);

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(2);
    expect(screen.getByText("No tag:sign")).toBeDefined();
  });

  it("keeps the group of events with no key beside a real one", () => {
    renderGroups([nest("a", "Fire"), nest("b")], PICKED, true);

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(3);
    expect(screen.getByText("No tag:sign")).toBeDefined();
  });

  it("draws an event under two groups in a card of each", () => {
    const both = {
      ...createRecord("a", DAY, DAY, ["Aspect", "Sign"]),
    };

    renderGroups([both], [{ field: "tag:*", tags: ["Aspect", "Sign"] }], true);

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(2);
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(2);
  });
});
