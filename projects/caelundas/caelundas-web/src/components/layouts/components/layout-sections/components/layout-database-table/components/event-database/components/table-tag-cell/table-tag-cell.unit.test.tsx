import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarSymbolsContext } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { TagIconsContext } from "../../../../../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead-icons.constants";

import { TableTagCell } from "./table-tag-cell";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";

const AT = new Date("2026-03-04T15:20:00.000Z");
const RECORD: CalendarEventRecord = {
  color: null,
  durationMinutes: 0,
  end: AT,
  id: "event",
  name: "Event",
  note: "",
  start: AT,
  tags: [
    { depth: 0, id: "body", name: "Body", names: ["Body"], path: "body" },
    {
      depth: 1,
      id: "sun",
      name: "Sun",
      names: ["Body", "Sun"],
      path: "body_sun",
    },
    {
      depth: 2,
      id: "venus",
      name: "Venus",
      names: ["Body", "Planet", "Venus"],
      path: "body_planet_venus",
    },
    {
      depth: 1,
      id: "other",
      name: "Other",
      names: ["Body", "Other"],
      path: "body_other",
    },
  ],
  timezone: "UTC",
};

describe(TableTagCell, () => {
  it("applies its class name", () => {
    render(
      <TableTagCell
        className="table-tag-cell"
        prefix="body"
        record={RECORD}
      />,
    );

    expect(screen.getByTestId("table-tag-cell").className).toBe(
      "table-tag-cell",
    );
  });

  it("draws a pill for each tag, named by its names past the prefix", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <TableTagCell
          prefix="body"
          record={RECORD}
        />
      </CalendarSymbolsContext>,
    );

    expect(
      screen.getAllByTestId("table-tag-pill").map((pill) => pill.textContent),
    ).toStrictEqual(["☀️Sun", "♀Planet / Venus", "Other"]);
  });

  it("draws the icon the facets gave a tag, beside its name", () => {
    render(
      <TagIconsContext value={new Map([["other", "globe"]])}>
        <TableTagCell
          prefix="body"
          record={RECORD}
        />
      </TagIconsContext>,
    );

    const body = screen.getAllByTestId("table-tag-pill")[2];

    expect(body?.querySelector("[data-testid='tag-icon']")).not.toBeNull();
  });

  it("sits each tag in an opaque pill", () => {
    render(
      <TableTagCell
        prefix="body"
        record={RECORD}
      />,
    );

    expect(screen.getAllByTestId("table-tag-pill")[0]?.className).toContain(
      "bg-background",
    );
  });

  it("draws nothing for a path the event has no tag beneath", () => {
    render(
      <TableTagCell
        prefix="zodiac"
        record={RECORD}
      />,
    );

    expect(screen.queryByTestId("table-tag-pill")).toBeNull();
  });
});
